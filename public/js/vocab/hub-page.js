// The Vocabulary tab (strategy, "The first launch"; mockups approved 15 Dec 2026, canvas "Blue Horizon app – Vocabulary hub and map"):
//   #vocab              the hub: three numbers, Review and Learn, the word sets as cards in the course's order
//   #vocab/set/<id>     a set's page: its words with their tiers, Learn and Test me
//   #vocab/word/<unit>  a word, tapped: its picture, sound, forms, tier, next review and history
// The sessions (learning a batch, a review, Test me) open over the page (vocab/session-page.js) and the page draws itself again when
// they're over, as the evidence changes.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { formatDate, t } from "../lx/i18n.js";
import { learning } from "../study/learning.js";
import { onProgressChange } from "../study/progress.js";
import { onPacksChange } from "../study/packs.js";
import { onCourseChange } from "../study/course.js";
import { speakWord } from "../study/voice.js";
import { dayKey } from "../know/streak.js";
import { TIER_GAPS } from "./memory.js";
import { DEFAULT_BATCH } from "./learn.js";
import { hubBadge } from "./badge.js";
import { hubCounts, hubMemories, hubPictures, hubSets, nextSet, setNumbers, today } from "./hub-data.js";
import { openVocabSession, thingPicture } from "./session-page.js";
import { dueWords } from "./reviews.js";

const DAY = 86_400_000;

const setPicture = (set, size) => thingPicture(set.things.find((thing) => thing.picture || thing.cardPicture) ?? set.things[0], size);

function meter(done, total) {
  const bar = el("span", { class: "lx-hub-meter", role: "img", "aria-label": t("study.vocab.learnedOf", { learned: done, total }) }, el("span", { style: `width:${total ? Math.round((100 * done) / total) : 0}%` }));
  return bar;
}

/** Renders the tab or a page under it into `page`; returns the view ({ title, back, refresh, dispose }). */
export function renderVocab(page, rest = []) {
  const lang = learning();
  const draw = () => {
    if (!page.isConnected && page.childElementCount) return;
    const data = hubSets(lang);
    if (!data) return void page.replaceChildren(ui.emptyState(t("study.learn.coming"), { pose: "idle" }));
    if (rest[0] === "set" && rest[1]) return setPage(page, data, decodeURIComponent(rest[1]));
    if (rest[0] === "word" && rest[1]) return wordPage(page, data, decodeURIComponent(rest[1]));
    hubPage(page, data);
  };
  draw();
  // The pictures come in after the app's start; the course and packs may too.
  hubPictures(lang).then(draw);
  const offs = [onProgressChange(draw), onPacksChange(draw), onCourseChange((one) => one === lang && draw())];
  const data = hubSets(lang);
  const title =
    rest[0] === "set" ? data?.sets.find((set) => set.id === decodeURIComponent(rest[1] ?? ""))?.title ?? t("study.vocab.title")
    : rest[0] === "word" ? (data?.byUnit.has(decodeURIComponent(rest[1] ?? "")) ? shownText(data.byUnit.get(decodeURIComponent(rest[1]))) : t("study.vocab.title"))
    : t("study.vocab.title");
  const back =
    rest[0] === "set" ? { href: "#vocab", label: t("study.vocab.title") }
    : rest[0] === "word" ? (() => {
        const set = data?.setOf.get(decodeURIComponent(rest[1] ?? ""));
        return set ? { href: `#vocab/set/${encodeURIComponent(set.id)}`, label: set.title } : { href: "#vocab", label: t("study.vocab.title") };
      })()
    : undefined;
  return { title, back, refresh: draw, dispose: () => offs.forEach((off) => off()) };
}

function hubPage(page, data) {
  const memories = hubMemories();
  const n = hubCounts(memories);
  const next = nextSet(data.sets, memories);
  const number = (value, label, strong) => el("span", { class: "lx-hub-number", "data-strong": strong ? "" : undefined }, el("strong", {}, String(value)), el("span", {}, label));
  const review = el(
    "button",
    { type: "button", class: "lx-hub-go", disabled: n.due ? undefined : true, onclick: () => startReview(data) },
    n.due ? t("study.vocab.reviewDue", { due: n.due }) : t("study.vocab.nothingDue"),
    icon("refresh"),
  );
  const learn = next
    ? el("button", { type: "button", class: "lx-hub-second", onclick: () => startLearning(data, next) }, icon("plus"), t("study.vocab.learnSet", { set: next.title }))
    : el("p", { class: "lx-muted" }, t("study.vocab.allPlanted"));
  const grid = el(
    "div",
    { class: "lx-hub-sets" },
    data.sets.map((set) => {
      const { learned, total, tier } = setNumbers(set, memories);
      return el(
        "a",
        { class: "lx-hub-set", href: `#vocab/set/${encodeURIComponent(set.id)}` },
        el("span", { class: "lx-hub-set-badge" }, hubBadge(tier)),
        setPicture(set, 52),
        el("span", { class: "lx-hub-set-title" }, set.title),
        el("span", { class: "lx-hub-small" }, learned ? t("study.vocab.learnedOf", { learned, total }) : t("study.vocab.words", { count: total })),
        meter(learned, total),
      );
    }),
  );
  page.replaceChildren(
    el(
      "div",
      { class: "lx-hub" },
      el("div", { class: "lx-hub-numbers" }, number(n.recall, t("study.vocab.canRecall"), true), number(n.learned, t("study.vocab.learned")), number(n.due, t("study.vocab.dueToday"))),
      el("div", { class: "lx-hub-actions" }, review, learn),
      el("h2", { class: "lx-hub-label" }, t("study.vocab.setsInOrder")),
      grid,
    ),
  );
}

function setPage(page, data, id) {
  const set = data.sets.find((one) => one.id === id);
  if (!set) return hubPage(page, data);
  const memories = hubMemories();
  const { learned, total, tier } = setNumbers(set, memories);
  const left = set.things.filter((thing) => !memories.has(thing.unit)).length;
  page.replaceChildren(
    el(
      "div",
      { class: "lx-hub" },
      el(
        "div",
        { class: "lx-hub-sethead" },
        setPicture(set, 64),
        el("div", {}, el("h1", { class: "lx-hub-h1" }, set.title), el("span", { class: "lx-hub-small" }, t("study.vocab.learnedOf", { learned, total }), " · ", t("study.vocab.setTier"), " ", hubBadge(tier, { size: 20 }))),
      ),
      el(
        "div",
        { class: "lx-hub-actions" },
        left
          ? el("button", { type: "button", class: "lx-hub-go", onclick: () => startLearning(data, set) }, t("study.vocab.learnNew", { count: Math.min(left, DEFAULT_BATCH) }), icon("chevron"))
          : el("p", { class: "lx-muted" }, t("study.vocab.setPlanted")),
        left ? el("button", { type: "button", class: "lx-hub-second", onclick: () => startTest(data, set) }, icon("target"), t("study.vocab.testMe")) : null,
      ),
      el("h2", { class: "lx-hub-label" }, t("study.vocab.wordsHead")),
      el(
        "ul",
        { class: "lx-hub-words" },
        set.things.map((thing) =>
          el(
            "li",
            {},
            el(
              "a",
              { href: `#vocab/word/${encodeURIComponent(thing.unit)}` },
              thingPicture(thing, 40),
              el("span", { class: "lx-hub-word" }, el("strong", { lang: learning() }, shownText(thing)), el("span", { class: "lx-hub-small" }, thing.means)),
              hubBadge(memories.get(thing.unit)?.tier ?? 0, { size: 24 }),
            ),
          ),
        ),
      ),
    ),
  );
}

/** How a thing is shown: with its article where it has one ("il caffè"). */
export const shownText = (thing) => thing.also?.[0] ?? thing.text;

function wordPage(page, data, unit) {
  const thing = data.byUnit.get(unit);
  if (!thing) return hubPage(page, data);
  const memory = hubMemories().get(unit);
  const lang = learning();
  const dateOfDay = (day) => formatDate(new Date((day - today()) * DAY + Date.now()), { weekday: "long", day: "numeric", month: "long" });
  let tierPart;
  if (memory) {
    const nextGap = TIER_GAPS[Math.min(memory.tier, TIER_GAPS.length) - 1];
    tierPart = el(
      "div",
      { class: "lx-hub-tierbox" },
      el("div", { class: "lx-hub-tierline" }, hubBadge(memory.tier, { size: 36 }), el("strong", {}, t("study.vocab.tier", { tier: memory.tier }))),
      el("p", {}, memory.dueDay <= today() ? t("study.vocab.dueNow") : t("study.vocab.nextReview", { date: dateOfDay(memory.dueDay) })),
      memory.tier < 10 ? el("p", { class: "lx-hub-small" }, t("study.vocab.climbsThen", { days: nextGap, tier: memory.tier + 1 })) : null,
      el("h2", { class: "lx-hub-label" }, t("study.vocab.history")),
      el("p", { class: "lx-hub-small" }, t("study.vocab.historyLine", { date: formatDate(new Date(memory.plantedAt), { day: "numeric", month: "long" }), reviews: memory.reviews - 1, lapses: memory.lapses })),
    );
  } else tierPart = el("div", { class: "lx-hub-tierbox" }, el("div", { class: "lx-hub-tierline" }, hubBadge(0, { size: 36 }), el("strong", {}, t("study.vocab.notStarted"))));
  page.replaceChildren(
    el(
      "div",
      { class: "lx-hub lx-hub-wordpage" },
      thingPicture(thing, 120),
      el("div", { class: "lx-hub-wordline" }, el("h1", { class: "lx-hub-h1", lang }, shownText(thing)), ui.iconButton("speaker", t("core.playAloud"), { onclick: () => speakWord(shownText(thing), { lang }) })),
      el("p", { class: "lx-hub-means" }, thing.means),
      thing.note ? el("p", { class: "lx-hub-small" }, thing.note) : null,
      thing.forms?.length ? el("p", { class: "lx-hub-small", lang }, t("study.vocab.forms"), " ", thing.forms.join(", ")) : null,
      tierPart,
    ),
  );
}

// ---------- the sessions ----------

function startLearning(data, set) {
  openVocabSession({ kind: "learn", data, set });
}
function startTest(data, set) {
  openVocabSession({ kind: "test", data, set });
}
function startReview(data) {
  const now = Date.now();
  const due = dueWords(hubMemories(), now, dayKey(now)).filter((unit) => data.byUnit.has(unit));
  if (due.length) openVocabSession({ kind: "review", data, due });
}

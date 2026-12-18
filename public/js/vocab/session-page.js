// The hub's sessions on the screen (strategy, "The first launch"; mockups approved 15 Dec 2026): learning a batch of a set (vocab/learn.js),
// a review of the due words (vocab/reviews.js reviewSession) and "Test me on this set" (reviews.js testSet), each over the page as a cover of
// its own with a way out at the top. The logic decides every question and what an answer counts as; this only shows the question, takes the
// answer, records the rows it gives back (progress.js record) and shows what came of it. The end of each: what was planted, what climbed or
// dropped, what's left, and the way on.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { t } from "../lx/i18n.js";
import { learning } from "../study/learning.js";
import { record } from "../study/progress.js";
import { hearsAnything, speakWord, stopSpeaking, unlockAudio } from "../study/voice.js";
import { loadPictures, pictureNode } from "../study/pictures.js";
import { dayKey } from "../know/streak.js";
import { holdReload } from "../lx/reload-holds.js";
import { learnBatch, nextBatch } from "./learn.js";
import { dueWords, moreDue, reviewSession, testSet } from "./reviews.js";
import { batchSize, reviewSize } from "./settings.js";
import { hubBadge } from "./badge.js";
import { hubMemories } from "./hub-data.js";

// The letters a keyboard may lack, under a typed answer: per language being learned.
const LETTERS = { it: ["à", "è", "é", "ì", "ò", "ù"] };

let open = null; // the session on the screen: { close }

/** A node's children replaced by these, the missing ones (null, false) left out. */
const fill = (node, ...children) => node.replaceChildren(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));

/** How a thing is shown: with its article where it has one ("il caffè"). */
const shown = (thing) => thing.also?.[0] ?? thing.text;

/** A picture by its id, on a tile `size` px; "Aa" where there's none. */
function picture(id, size) {
  const box = el("span", { class: "lx-hub-pic", style: `--pic:${size}px`, "aria-hidden": "true" });
  if (!id) box.append(el("span", { class: "lx-hub-aa" }, "Aa"));
  else loadPictures([id]).then((ok) => ok && box.replaceChildren(pictureNode(id)));
  return box;
}

/** A thing's picture (its question picture, else its card's), on a tile `size` px; "Aa" where it has none. */
export const thingPicture = (thing, size = 44) => picture(thing.picture ?? thing.cardPicture, size);

/**
 * Opens a session over the app: { kind: "learn" | "review" | "test", data (hub-data.js hubSets), set (learn, test), due (review: the due
 * units, most likely forgotten first) }.
 */
export function openVocabSession(start) {
  open?.close();
  const lang = learning();
  const { data } = start;
  // Whether this phone can say the words: asked as each run begins (a browser's voices can come after the app's start).
  let sound = hearsAnything();
  const cover = el("div", { class: "lx-hub-session", role: "dialog", "aria-modal": "true" });
  const head = el("div", { class: "lx-hub-session-head" });
  const body = el("div", { class: "lx-hub-session-body" });
  const foot = el("div", { class: "lx-hub-session-foot" });
  cover.append(head, body, foot);
  document.body.append(cover);
  unlockAudio();
  const hash = location.hash;
  // An app update waits while it's open (shell/new-version.js): a reload would cut the session short.
  const releaseReload = holdReload("session");
  // A tap that lands within a moment of the screen changing was meant for the screen before (a double tap on Check, or on "I don't know"
  // where "I know this" was): it's let go.
  const SETTLE = 300;
  let changedAt = 0;
  const changed = () => (changedAt = performance.now());
  cover.addEventListener("click", (event) => {
    if (performance.now() - changedAt < SETTLE && event.target.closest("button")) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);
  // The word said a moment after it's shown; never after the screen has moved on.
  let saying = null;
  const sayLater = (thing, wait) => {
    clearTimeout(saying);
    saying = setTimeout(() => say(thing), wait);
  };
  const close = () => {
    clearTimeout(saying);
    releaseReload();
    stopSpeaking();
    cover.remove();
    removeEventListener("hashchange", onHash);
    open = null;
  };
  const onHash = () => location.hash !== hash && close();
  addEventListener("hashchange", onHash);
  open = { close };
  const say = (thing) => sound && speakWord(shown(thing), { lang });

  // ---------- one run: learning a batch, a review, a test ----------
  let run = null;
  const seed = String(Date.now());
  let runs = 0;
  function begin(next) {
    const memories = hubMemories();
    sound = hearsAnything();
    const planted = (unit) => memories.has(unit);
    if (next.kind === "learn") {
      const batch = nextBatch(next.set.things, planted, batchSize(), next.first ?? []);
      if (!batch.length) return endScreen({ ...next, planted: [], left: [] });
      const fillers = next.set.things.filter((thing) => planted(thing.unit));
      run = { ...next, batch, before: memories, session: learnBatch(batch, { pool: data.pool, isWord: data.isWord, seed, sound, fillers, id: `${seed}:${++runs}` }), answered: 0 };
    } else if (next.kind === "review") {
      const things = next.due.slice(0, reviewSize()).map((unit) => data.byUnit.get(unit)).filter(Boolean);
      run = { ...next, things, before: memories, session: reviewSession(things, memories, { pool: data.pool, isWord: data.isWord, seed, sound }), firsts: 0 };
    } else {
      const things = next.set.things.filter((thing) => !planted(thing.unit));
      run = { ...next, things, before: memories, session: testSet(next.set.things, planted, { pool: data.pool, isWord: data.isWord }), firsts: 0 };
    }
    ask();
  }

  function title() {
    if (run.kind === "review") return t("study.vocab.reviewOf", { n: Math.min(run.firsts + 1, run.things.length), total: run.things.length });
    if (run.kind === "test") return t("study.vocab.testOf", { set: run.set.title, n: Math.min(run.firsts + 1, run.things.length), total: run.things.length });
    const planted = run.session.progress().filter((one) => one.at === "planted").length;
    return t("study.vocab.learnOf", { set: run.set.title, planted, total: run.batch.length });
  }
  function header() {
    fill(head, ui.iconButton("cross", t("study.vocab.close"), { onclick: close }), el("span", { class: "lx-hub-session-title" }, title()));
  }

  // ---------- a question ----------
  async function ask() {
    clearTimeout(saying);
    // The screen before goes at once: nothing on it can be pressed while the next question gets ready.
    changed();
    fill(foot);
    const q = run.session.ask();
    if (!q) return endScreen(run);
    const thing = data.byUnit.get(q.unit);
    // A question about pictures waits for them (kept on the phone, or fetched); where they can't come (offline before they were kept), it's
    // asked in words: the same question, its meaning in place of the pictures.
    const others = (q.options ?? []).map((unit) => data.byUnit.get(unit));
    const ids = q.kind === "pick-picture" ? others.map((one) => one.picture) : q.from === "picture" ? [thing.picture] : [];
    const pictured = ids.length ? await loadPictures(ids) : true;
    if (run.session.ask() !== q) return;
    changed();
    header();
    // What's asked, on the cover (and each choice's word on it): for its tests in a browser (tests/e2e/vocab.py).
    cover.dataset.unit = q.unit;
    cover.dataset.kind = body.dataset.view = q.kind;
    fill(foot);
    if (q.kind === "card") return card(q, thing);
    const prompt = (text) => el("p", { class: "lx-hub-prompt" }, text);
    // What the question shows: the word, its sound, its English, or its picture.
    const cue = () => {
      if (q.from === "sound") {
        sayLater(thing, 250);
        return el("button", { type: "button", class: "lx-hub-hear", onclick: () => say(thing), "aria-label": t("core.playAloud") }, icon("speaker"));
      }
      if (q.from === "word") return el("p", { class: "lx-hub-cue", lang }, shown(thing));
      if (q.from === "picture" && pictured) return el("div", { class: "lx-hub-cuepic" }, picture(thing.picture, 140));
      return el("div", { class: "lx-hub-cuepic" }, thing.picture || thing.cardPicture ? picture(thing.picture ?? thing.cardPicture, 96) : null, el("p", { class: "lx-hub-cue" }, thing.means));
    };
    const right = (q.options ?? []).indexOf(q.unit);
    const quick = q.filler ? el("span", { class: "lx-hub-tag" }, t("study.vocab.quickOne")) : null;
    if (q.kind === "pick-picture" && pictured) {
      fill(body, quick, prompt(t("study.vocab.whichPicture")), cue(), ui.pictureChoices(others.map((one) => ({ label: "", picture: picture(one.picture, 96) })), right, { onAnswer: ({ picked }) => answered(q, thing, q.options[picked]) }));
    } else if (q.kind === "pick-means" || q.kind === "pick-picture") {
      fill(body, quick, prompt(t("study.vocab.whatMeans")), cue(), ui.choiceList(others.map((one) => one.means), right, { onAnswer: ({ picked }) => answered(q, thing, q.options[picked]), lang: "en" }));
    } else if (q.kind === "pick-word") {
      fill(body, quick, prompt(t("study.vocab.whichWord")), cue(), ui.choiceList(others.map(shown), right, { onAnswer: ({ picked }) => answered(q, thing, q.options[picked]), lang }));
    } else if (q.kind === "build") {
      fill(body, prompt(q.by === "word" ? t("study.vocab.buildPhrase") : t("study.vocab.buildWord")), cue(), ui.arrange(q.tiles, q.parts, { onCheck: ({ placed }) => answered(q, thing, placed), lang, order: lang }));
    } else typing(q, thing, prompt, cue);
    const choices = body.querySelector("[data-part='choice-list'], [data-part='picture-choices']");
    if (choices) [...choices.children].forEach((choice, i) => (choice.dataset.unit = q.options[i]));
  }

  function typing(q, thing, prompt, cue) {
    changed();
    const input = el("input", { type: "text", class: "lx-hub-input", lang, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "done", "aria-label": t("study.vocab.yourAnswer"), placeholder: t("study.vocab.yourAnswer") });
    const letters = el(
      "div",
      { class: "lx-hub-letters" },
      (LETTERS[lang] ?? []).map((letter) =>
        el("button", { type: "button", lang, onclick: () => {
          const at = input.selectionStart ?? input.value.length;
          input.value = input.value.slice(0, at) + letter + input.value.slice(input.selectionEnd ?? at);
          input.focus();
          input.setSelectionRange(at + 1, at + 1);
        } }, letter),
      ),
    );
    const check = () => !input.readOnly && input.value.trim() && answered(q, thing, input.value);
    input.addEventListener("keydown", (event) => event.key === "Enter" && (event.preventDefault(), check()));
    const tier = run.kind === "review" ? run.before.get(q.unit)?.tier : null;
    fill(
      body,
      el("div", { class: "lx-hub-promptline" }, prompt(t("study.vocab.typeIt")), tier ? el("span", { class: "lx-hub-small" }, hubBadge(tier, { size: 18 }), " ", t("study.vocab.tier", { tier })) : null),
      cue(),
      input,
      letters,
    );
    fill(
      foot,
      el("button", { type: "button", class: "lx-hub-quiet", onclick: () => answered(q, thing, null) }, t("study.vocab.dontKnow")),
      el("button", { type: "button", class: "lx-hub-go", onclick: check }, t("core.check")),
    );
    setTimeout(() => input.focus(), 50);
  }

  // A new word's card: picture, word, sound, meaning, forms; "I know this" for a word not met yet.
  function card(q, thing) {
    const isNew = run.session.progress().find((one) => one.unit === q.unit)?.at === null;
    fill(
      body,
      el("span", { class: "lx-hub-tag" }, isNew ? t("study.vocab.newWord") : t("study.vocab.lookAgain")),
      thing.cardPicture ?? thing.picture ? picture(thing.cardPicture ?? thing.picture, 140) : null,
      el("div", { class: "lx-hub-wordline" }, el("h1", { class: "lx-hub-h1", lang }, shown(thing)), ui.iconButton("speaker", t("core.playAloud"), { onclick: () => say(thing) })),
      el("p", { class: "lx-hub-means" }, thing.means),
      thing.note ? el("p", { class: "lx-hub-small" }, thing.note) : null,
      thing.forms?.length ? el("p", { class: "lx-hub-small", lang }, t("study.vocab.forms"), " ", thing.forms.join(", ")) : null,
    );
    sayLater(thing, 300);
    fill(
      foot,
      isNew
        ? el("button", { type: "button", class: "lx-hub-quiet", onclick: () => {
            const check = run.session.knowThis();
            typing(check, thing, (text) => el("p", { class: "lx-hub-prompt" }, text), () => el("p", { class: "lx-hub-cue" }, thing.means));
          } }, t("study.vocab.iKnowThis"))
        : null,
      el("button", { type: "button", class: "lx-hub-go", onclick: () => {
        record(run.session.answer(undefined).rows);
        ask();
      } }, t("study.vocab.gotIt")),
    );
  }

  // ---------- an answer and what came of it ----------
  function answered(q, thing, given) {
    clearTimeout(saying);
    const reply = run.session.answer(given);
    if (reply.rows.length) record(reply.rows);
    if (reply.first) run.firsts++;
    if (reply.result === "almost" || reply.result === "again") {
      // The same question once more: a typing slip.
      const note = el("p", { class: "lx-hub-note", "data-meaning": "slipping" }, icon("clock"), t("study.vocab.almost"));
      body.querySelector(".lx-hub-note")?.remove();
      body.append(note);
      const input = body.querySelector("input");
      if (input) input.select();
      return;
    }
    const right = reply.result === "right";
    if (!q.options && q.kind !== "build") say(thing);
    const lines = [];
    if (right) lines.push(el("strong", {}, reply.planted ? (q.activity === "vocab-know-this" ? t("study.vocab.knownTier5") : t("study.vocab.planted")) : t("study.vocab.right")));
    else {
      lines.push(el("strong", {}, t("study.vocab.notQuite")), " ", el("span", { lang }, shown(thing)), " · ", el("span", {}, thing.means));
      if (run.kind === "review" && reply.first && !q.help) {
        const tier = run.before.get(q.unit)?.tier ?? 1;
        if (tier > 1) lines.push(el("span", { class: "lx-hub-drop" }, hubBadge(tier, { size: 18 }), icon("chevron"), hubBadge(tier - 1, { size: 18 }), " ", t("study.vocab.tierDrop", { from: tier, to: tier - 1 })));
        lines.push(el("span", { class: "lx-hub-small" }, t("study.vocab.comesBackReview")));
      } else if (run.kind === "learn" && !q.filler) lines.push(el("span", { class: "lx-hub-small" }, reply.left ? t("study.vocab.leftBatch") : t("study.vocab.comesAgain")));
      else if (run.kind === "test") lines.push(el("span", { class: "lx-hub-small" }, t("study.vocab.toLearn")));
    }
    for (const field of body.querySelectorAll("input")) field.readOnly = true;
    for (const letter of body.querySelectorAll(".lx-hub-letters button")) letter.disabled = true;
    changed();
    fill(
      foot,
      el("div", { class: "lx-hub-result", "data-meaning": right ? "right" : "wrong" }, icon(right ? "check" : "cross"), el("div", {}, ...lines)),
      el("button", { type: "button", class: "lx-hub-go", onclick: ask, autofocus: true }, t("study.vocab.goOn")),
    );
    foot.querySelector(".lx-hub-go").focus();
  }

  // ---------- the end ----------
  function endScreen(done) {
    changed();
    cover.dataset.kind = body.dataset.view = "end";
    fill(head, ui.iconButton("cross", t("study.vocab.close"), { onclick: close }));
    const after = hubMemories();
    const row = (thing, ...end) => el("li", {}, picture(thing.picture ?? thing.cardPicture, 36), el("span", { class: "lx-hub-word" }, el("strong", { lang }, shown(thing)), el("span", { class: "lx-hub-small" }, thing.means)), ...end);
    const buttons = [];
    const now = Date.now();
    const due = dueWords(after, now, dayKey(now)).filter((unit) => data.byUnit.has(unit));
    const reviewButton = () => due.length && el("button", { type: "button", class: "lx-hub-second", onclick: () => begin({ kind: "review", data, due }) }, icon("refresh"), t("study.vocab.reviewDue", { due: due.length }));
    const doneButton = el("button", { type: "button", class: "lx-hub-quiet", onclick: close }, t("study.vocab.doneForNow"));
    let content;
    if (done.kind === "learn") {
      const planted = (done.batch ?? []).filter((thing) => after.has(thing.unit) && !done.before?.has(thing.unit));
      const left = done.session?.left() ?? [];
      const remaining = done.set.things.filter((thing) => !after.has(thing.unit)).length;
      content = [
        el("span", { class: "lx-hub-tag" }, done.set.title),
        el("h1", { class: "lx-hub-h1" }, planted.length ? t("study.vocab.batchPlanted", { count: planted.length }) : left.length ? t("study.vocab.nonePlanted") : t("study.vocab.setPlanted")),
        planted.length ? el("p", {}, t("study.vocab.backTomorrow")) : null,
        el("ul", { class: "lx-hub-words" }, planted.map((thing) => row(thing, hubBadge(after.get(thing.unit)?.tier ?? 1, { size: 24 })))),
        left.length ? el("p", { class: "lx-hub-small" }, t("study.vocab.leftNote", { count: left.length })) : null,
        remaining ? el("p", { class: "lx-hub-small" }, t("study.vocab.setLeft", { set: done.set.title, count: remaining })) : null,
      ];
      if (remaining) buttons.push(el("button", { type: "button", class: "lx-hub-go", onclick: () => begin({ kind: "learn", data, set: done.set, first: left }) }, t("study.vocab.moreNew", { count: Math.min(remaining, batchSize()) }), icon("chevron")));
      buttons.push(reviewButton());
    } else if (done.kind === "review") {
      const { right, wrong } = done.session.results();
      const climbed = right.filter((unit) => (after.get(unit)?.tier ?? 0) > (done.before.get(unit)?.tier ?? 0));
      const more = moreDue(done.due, done.things.length);
      content = [
        el("span", { class: "lx-hub-tag" }, t("study.vocab.review")),
        el("h1", { class: "lx-hub-h1" }, t("study.vocab.reviewed", { count: done.things.length })),
        el("p", {}, t("study.vocab.reviewRight", { right: right.length, again: wrong.length })),
        climbed.length ? el("h2", { class: "lx-hub-label" }, t("study.vocab.climbed", { count: climbed.length })) : null,
        el("ul", { class: "lx-hub-words" }, climbed.map((unit) => row(data.byUnit.get(unit), el("span", { class: "lx-hub-drop" }, hubBadge(done.before.get(unit)?.tier ?? 1, { size: 24 }), icon("chevron"), hubBadge(after.get(unit)?.tier ?? 1, { size: 24 }))))),
        wrong.length ? el("h2", { class: "lx-hub-label" }, t("study.vocab.backOne", { count: wrong.length })) : null,
        wrong.length ? el("p", { class: "lx-hub-small", lang }, wrong.map((unit) => shown(data.byUnit.get(unit))).join(", "), " · ", t("study.vocab.comeBackSoon")) : null,
      ];
      if (more) buttons.push(el("button", { type: "button", class: "lx-hub-go", onclick: () => begin({ kind: "review", data, due: dueWords(after, Date.now(), dayKey(Date.now())).filter((unit) => data.byUnit.has(unit)) }) }, t("study.vocab.reviewMore", { count: Math.min(more, reviewSize()) }), icon("chevron")));
    } else {
      const { right, wrong } = done.session.results();
      content = [
        el("span", { class: "lx-hub-tag" }, t("study.vocab.testOfSet", { set: done.set.title })),
        el("h1", { class: "lx-hub-h1" }, t("study.vocab.knewOf", { right: right.length, total: done.things.length })),
        el("p", {}, t("study.vocab.testExplained", { right: right.length, wrong: wrong.length })),
        el("ul", { class: "lx-hub-words" }, done.things.map((thing) => row(thing, right.includes(thing.unit) ? hubBadge(5, { size: 24 }) : el("span", { class: "lx-hub-small" }, t("study.vocab.toLearnShort"))))),
      ];
      if (wrong.length) buttons.push(el("button", { type: "button", class: "lx-hub-go", onclick: () => begin({ kind: "learn", data, set: done.set, first: wrong }) }, t("study.vocab.learnThese", { count: Math.min(wrong.length, batchSize()) }), icon("chevron")));
    }
    buttons.push(doneButton);
    fill(body, el("div", { class: "lx-hub-end" }, ...content));
    fill(foot, ...buttons.filter(Boolean));
  }

  begin(start);
}

// The Statistics tab (strategy, "The first launch"; mockup "Statistics", approved 15 Dec 2026): the words you can recall and the words
// learned, the words on each of the ten tiers, the questions answered in the last 14 days, and the words due in the next 7. All worked out
// from the evidence (the hub's own answers) and the word memories, never stored.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { formatDate, t } from "../lx/i18n.js";
import { learning } from "../study/learning.js";
import { allEvidence, onProgressChange } from "../study/progress.js";
import { answeredPerDay, duePerDay, perTier, AHEAD, LAST_DAYS } from "./stats.js";
import { hubBadge } from "./badge.js";
import { hubCounts, hubMemories, today } from "./hub-data.js";

const DAY = 86_400_000;

function bars(values, labels, { label }) {
  const most = Math.max(1, ...values);
  return el(
    "div",
    { class: "lx-stats-bars", role: "img", "aria-label": label },
    values.map((value, i) => el("span", { class: "lx-stats-bar" }, el("span", { class: "lx-stats-value" }, value ? String(value) : ""), el("span", { class: "lx-stats-fill", style: `height:${Math.round((100 * value) / most)}%` }), el("span", { class: "lx-stats-day" }, labels[i]))),
  );
}

/** Renders Statistics into `page`; returns its view. */
export function renderStats(page) {
  const lang = learning();
  const draw = () => {
    const now = Date.now();
    const memories = hubMemories(lang);
    const n = hubCounts(memories, now);
    const tiers = perTier(memories);
    const most = Math.max(1, ...tiers);
    // A day's name from the learner's day (it turns at 4 am), not the clock's: noon of that day in UTC, named in UTC.
    const todayN = today(now);
    const dayLabel = (offset) => formatDate(new Date((todayN + offset) * DAY + DAY / 2), { weekday: "short", timeZone: "UTC" });
    const answered = answeredPerDay(allEvidence().filter((row) => (row.lang ?? "nl") === lang), now);
    const due = duePerDay(memories, todayN);
    const card = (...children) => el("section", { class: "lx-stats-card" }, ...children);
    page.replaceChildren(
      el(
        "div",
        { class: "lx-hub" },
        el(
          "div",
          { class: "lx-hub-numbers" },
          el("span", { class: "lx-hub-number", "data-strong": "" }, el("strong", {}, String(n.recall)), el("span", {}, t("study.vocab.statsRecall"))),
          el("span", { class: "lx-hub-number" }, el("strong", {}, String(n.learned)), el("span", {}, t("study.vocab.statsLearned"))),
        ),
        card(
          el("h2", { class: "lx-hub-label" }, t("study.vocab.byTier")),
          el(
            "ul",
            { class: "lx-stats-tiers" },
            tiers.map((count, i) => el("li", {}, hubBadge(i + 1, { size: 24 }), el("span", { class: "lx-stats-track" }, el("span", { style: `width:${Math.round((100 * count) / most)}%` })), el("strong", {}, String(count)))),
          ),
        ),
        card(
          el("h2", { class: "lx-hub-label" }, t("study.vocab.answeredHead", { days: LAST_DAYS })),
          el("p", { class: "lx-hub-small" }, t("study.vocab.answeredLine", { days: answered.filter(Boolean).length, of: LAST_DAYS, questions: answered.reduce((a, b) => a + b, 0) })),
          bars(answered, answered.map((_, i) => (i === LAST_DAYS - 1 ? t("study.vocab.today") : i % 2 ? "" : dayLabel(i - (LAST_DAYS - 1)).slice(0, 2))), { label: t("study.vocab.answeredHead", { days: LAST_DAYS }) }),
        ),
        card(
          el("h2", { class: "lx-hub-label" }, t("study.vocab.dueHead", { days: AHEAD })),
          bars(due, due.map((_, i) => (i === 0 ? t("study.vocab.today") : dayLabel(i))), { label: t("study.vocab.dueHead", { days: AHEAD }) }),
        ),
      ),
    );
  };
  draw();
  const off = onProgressChange(draw);
  return { title: t("study.vocab.statsTitle"), refresh: draw, dispose: off };
}

// Two cards of the Practice tab (strategy "The app's tabs": the treasure shelf, one row of how many words are in each tier, tapping it
// opens Me; and one card with the next unit on the map). Drawn by know/today.js among its cards, each kept while what it shows is the same.

import { el } from "../lx/ui.js";
import { t } from "../lx/i18n.js";
import { tierBadge, tierName } from "../lx/tier-badge.js";
import { learning } from "../study/learning.js";
import { studiedUnits, unitState } from "../study/progress.js";
import { courseNow } from "../study/course-now.js";

/** How many of the learner's words and phrases are in each tier, 1–8 ([count at tier 1, …, at tier 8]). */
export function tierCounts(lang = learning(), now = Date.now()) {
  const counts = Array(8).fill(0);
  for (const unit of studiedUnits(lang)) {
    if (!unit.startsWith("w:") && !unit.startsWith("c:")) continue;
    const state = unitState(unit, { lang, now });
    if (!state.isNew && state.tier >= 1) counts[state.tier - 1]++;
  }
  return counts;
}

/** The treasure shelf: { key, node } or null when nothing has a tier yet. */
export function shelfCard(now = Date.now()) {
  const counts = tierCounts(learning(), now);
  if (!counts.some(Boolean)) return null;
  const node = el(
    "a",
    { class: "lx-shelf", href: "#know", "aria-label": t("home.shelfLabel") },
    ...counts.map((count, i) => el("span", { class: "lx-shelf-tier", "data-count": String(count), title: `${tierName(i + 1)}: ${count}` }, tierBadge(i + 1, { size: 26 }), el("span", { class: "lx-shelf-count" }, String(count)))),
  );
  return { key: JSON.stringify(["shelf", counts]), node };
}

/** The next unit on the map: { key, node } or null without a course. */
export function nextUnitCard() {
  const course = courseNow();
  const unit = course?.progress.current;
  if (!unit) return null;
  const place = course.course.places[unit.place]?.name ?? unit.place;
  const node = el(
    "a",
    { class: "lx-next-unit", href: "#study" },
    tierBadge(unit.tier, { size: 34 }),
    el("span", { class: "lx-next-unit-text" }, el("span", { class: "lx-next-unit-kicker" }, t("home.nextUnit", { place })), el("span", { class: "lx-next-unit-title" }, unit.title)),
    el("span", { class: "lx-next-unit-go" }, t("home.openMap")),
  );
  return { key: JSON.stringify(["next-unit", unit.id, unit.tier, unit.stops.map((stop) => stop.done)]), node };
}

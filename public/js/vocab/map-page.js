// The Map tab (strategy, "The concept: hubs and the map" and "The first launch"; mockup "Map · the path of word sets", approved 15 Dec
// 2026): the course's units in order, each with its place and what it teaches, and its word sets as circles along a path. A circle is empty
// (not started) or shows its tier; the map's "next" is the first circle not started. Tapping a circle opens that set's learning in the
// Vocabulary hub (the map has no sessions of its own); a set whose words are all planted opens its page. Nothing blocks.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { t } from "../lx/i18n.js";
import { learning } from "../study/learning.js";
import { onProgressChange } from "../study/progress.js";
import { onPacksChange } from "../study/packs.js";
import { onCourseChange } from "../study/course.js";
import { hubBadge } from "./badge.js";
import { hubMemories, hubPictures, hubSets, setNumbers } from "./hub-data.js";
import { openVocabSession, thingPicture } from "./session-page.js";

/** Renders the Map into `page`; returns its view. */
export function renderMap(page) {
  const lang = learning();
  const draw = () => {
    const data = hubSets(lang);
    if (!data) return void page.replaceChildren(ui.emptyState(t("study.learn.coming"), { pose: "idle" }));
    const memories = hubMemories();
    // The next: the first circle not started (no word of it planted).
    const next = data.sets.find((set) => setNumbers(set, memories).learned === 0) ?? null;
    let turn = 0;
    const circle = (set) => {
      const { learned, total, tier } = setNumbers(set, memories);
      const open = () => (learned < total ? openVocabSession({ kind: "learn", data, set }) : (location.hash = `#vocab/set/${encodeURIComponent(set.id)}`));
      const isNext = set === next;
      // The path winds: each circle a step to one side, then back.
      const side = ["0%", "28%", "0%", "-28%"][turn++ % 4];
      return el(
        "li",
        { class: "lx-map-stop", style: `--side:${side}`, "data-next": isNext ? "" : undefined },
        el(
          "button",
          { type: "button", class: "lx-map-circle", onclick: open, "aria-label": t("study.vocab.mapSet", { set: set.title, learned, total }) },
          thingPicture(set.things.find((thing) => thing.picture || thing.cardPicture) ?? set.things[0], 64),
          el("span", { class: "lx-map-badge" }, hubBadge(tier, { size: 26 })),
        ),
        isNext ? el("span", { class: "lx-map-start" }, t("study.vocab.start")) : null,
        el("span", { class: "lx-map-name" }, set.title),
      );
    };
    page.replaceChildren(
      el(
        "div",
        { class: "lx-map" },
        data.units.map((unit) =>
          el(
            "section",
            { class: "lx-map-unit" },
            el("p", { class: "lx-hub-label" }, t("study.vocab.unitAt", { n: unit.n, place: unit.place })),
            el("h2", { class: "lx-hub-h1" }, unit.title),
            unit.canDo ? el("p", { class: "lx-hub-small" }, unit.canDo) : null,
            el("ol", { class: "lx-map-path" }, unit.sets.map(circle)),
          ),
        ),
      ),
    );
    // Where you are: the next circle in view, when the map first shows its circles (not each time it's drawn again).
    if (!placed && data.sets.length) {
      placed = true;
      requestAnimationFrame(() => page.querySelector("[data-next]")?.scrollIntoView({ block: "center" }));
    }
  };
  let placed = false;
  draw();
  hubPictures(lang).then(draw);
  const offs = [onProgressChange(draw), onPacksChange(draw), onCourseChange((one) => one === lang && draw())];
  return { title: t("study.vocab.mapTitle"), refresh: draw, dispose: () => offs.forEach((off) => off()) };
}

// The Learn tab for a language with a course (strategy "The Learn map"; Rafael, 13 Dec 2026: the mockups' map zoomed on Roma, the unit's
// panel as a sheet over the map (option A), the path view, "x of y met"). Two views of one course, switched at the top and remembered:
//   Map   the country's outline with each unit at its place, the lines its "needs", zoomed in on the unit to go on with; it works like a map
//         app (drag, pinch, the wheel, +, − and back to where you are). A card under it says where you are and what's next.
//   Path  the units as a list in the plan's order, each with its stops; locked ones closed.
// A unit opens its panel: its can-do, its tier, its stops in order (done, next, coming), Continue (the next stop the app can play) and the
// unit test, to skip it. Everything it shows comes from study/course-now.js (course-progress.js's rules); nothing here decides anything.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { t } from "../lx/i18n.js";
import { tierBadge } from "../lx/tier-badge.js";
import { courseNow } from "./course-now.js";
import { clampView, frameOfMap, panView, startView, unitSpots, zoomView } from "./learn-map-view.js";

const NS = "http://www.w3.org/2000/svg";
const VIEW_KEY = "lx.learn.view.v1";
const STATE_NAME = { done: () => t("study.learn.stateDone"), open: () => t("study.learn.stateOpen"), locked: () => t("study.learn.stateLocked") };
const KIND_TITLE = { lesson: () => t("study.learn.kindLesson"), story: () => t("study.learn.kindStory"), speaking: () => t("study.learn.kindSpeaking"), speed: () => t("study.learn.kindSpeed"), test: () => t("study.learn.kindTest") };
const titleOf = (stop) => stop.title ?? KIND_TITLE[stop.kind]();
const STOP_ICON = { lesson: "book", story: "chat", speaking: "mic", speed: "clock", test: "target" };

const svgEl = (name, attrs = {}, ...children) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) if (value !== null && value !== undefined) node.setAttribute(key, String(value));
  node.append(...children.filter(Boolean));
  return node;
};
const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === "path" ? "path" : "map";
  } catch {
    return "map";
  }
};
const keepView = (view) => {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {}
};

// Where a stop leads: a lesson its session; the other kinds their own page (study/stop-page.js, #study/stop/<kind>/<unit>). A stop that
// isn't ready leads nowhere.
export const stopHref = (stop, unit) => {
  if (!stop.ready) return null;
  if (stop.kind === "lesson") return `#study/session/lesson/${encodeURIComponent(stop.ref)}?from=learn`;
  return `#study/stop/${stop.kind}/${encodeURIComponent(unit.id)}`;
};

function stopSub(stop, now) {
  if (stop.done) return t("study.learn.stopDone");
  if (!stop.ready) return t("study.learn.stopComing");
  if (stop.kind === "lesson") {
    const met = now.met.get(stop.ref);
    return met ? t("study.learn.lessonMet", { met: met.met, total: met.total }) : null;
  }
  return null;
}

// One stop as a row: its mark (done, next, ahead), its kind's icon, its title and where it stands.
function stopRow(stop, unit, now, isNext) {
  const mark = el("span", { class: "lx-stop-mark", "data-state": stop.done ? "done" : isNext ? "next" : "ahead" }, icon(stop.done ? "check" : STOP_ICON[stop.kind]));
  const text = el("span", { class: "lx-stop-text" }, el("span", { class: "lx-stop-title" }, titleOf(stop)), stopSub(stop, now) ? el("span", { class: "lx-stop-sub" }, stopSub(stop, now)) : null);
  // The stops go in order (strategy, Rafael chose A): a stop opens once those before it are done; a done one can be taken again, and the
  // unit test any time (it skips the unit).
  const reachable = stop.done || isNext || stop.kind === "test";
  // A locked unit can still be tested out (strategy: the test-out opens any unit at any time): its test, nothing else.
  const href = reachable && (unit.state !== "locked" || stop.kind === "test") ? stopHref(stop, unit) : null;
  return el("li", { class: "lx-stop", "data-kind": stop.kind, "data-ready": String(stop.ready) }, href ? el("a", { href, class: "lx-stop-link" }, mark, text) : el("span", { class: "lx-stop-link" }, mark, text));
}

function stopList(unit, now) {
  const next = unit.stops.find((stop) => !stop.done && stop.ready);
  return el("ol", { class: "lx-stops" }, ...unit.stops.map((stop) => stopRow(stop, unit, now, stop === next)));
}

const unitNumber = (now, unit) => now.progress.units.indexOf(unit) + 1;
const placeName = (now, unit) => now.course.places[unit.place]?.name ?? unit.place;

// The unit's head: "Unit 1 · Roma", its title, its tier with its name.
function unitHead(now, unit) {
  return el(
    "div",
    { class: "lx-unit-head" },
    el("div", { class: "lx-unit-names" }, el("span", { class: "lx-unit-kicker" }, t("study.learn.unitAt", { n: unitNumber(now, unit), place: placeName(now, unit) })), el("h2", { class: "lx-unit-title" }, unit.title)),
    tierBadge(unit.tier, { size: 36, named: true }),
  );
}

// Continue and the unit test, under a unit's stops.
function unitActions(now, unit) {
  const next = unit.stops.find((stop) => !stop.done && stop.ready);
  const href = unit.state !== "locked" && next ? stopHref(next, unit) : null;
  const go = href
    ? el("a", { part: "button", variant: "go", "data-block": "", href }, t("study.learn.continue", { title: titleOf(next) }))
    : el("p", { class: "lx-unit-wait" }, unit.state === "locked" ? t("study.learn.lockedNeeds") : unit.state === "done" ? t("study.learn.unitDone") : t("study.learn.restComing"));
  const test = unit.stops.find((stop) => stop.kind === "test");
  const testHref = test && unit.state !== "done" ? stopHref(test, unit) : null; // locked too: the test-out
  const skip = testHref ? el("a", { class: "lx-unit-skip", href: testHref }, t("study.learn.takeTest")) : unit.state !== "done" ? el("p", { class: "lx-unit-skip", "aria-disabled": "true" }, t("study.learn.testComing")) : null;
  return el("div", { class: "lx-unit-actions" }, go, skip);
}

// ---------- the panel (option A: a sheet over the map) ----------

function openPanel(now, unit) {
  const layer = ui.sheetLayer({ label: unit.title });
  layer.lxBody.append(
    el(
      "div",
      { class: "lx-unit-panel" },
      unitHead(now, unit),
      el("p", { class: "lx-unit-cando" }, el("b", {}, t("study.learn.canDoLead")), " ", unit.canDo),
      stopList(unit, now),
      unitActions(now, unit),
    ),
  );
  layer.lxBody.addEventListener("click", (event) => event.target.closest("a[href]") && layer.lxClose?.({ animate: false }));
  layer.lxOpen();
  return layer;
}

// ---------- the map ----------

function mapView(now, onUnit) {
  const { course, progress } = now;
  const frame = frameOfMap(course.map);
  const spots = unitSpots(course);
  const here = progress.current ?? progress.units.find((unit) => unit.state === "open") ?? progress.units[0];
  const svg = svgEl("svg", { class: "lx-learn-map", role: "img", "aria-label": t("study.learn.mapLabel"), preserveAspectRatio: "xMidYMid meet" });
  const world = svgEl("g");
  svg.append(svgEl("rect", { class: "lx-map-sea", x: -frame.width, y: -frame.height, width: frame.width * 3, height: frame.height * 3 }), world);
  for (const country of course.map.countries) world.append(svgEl("path", { d: country.path, class: country.main ? "lx-map-land" : "lx-map-neighbour", "fill-rule": "evenodd" }));
  const byId = new Map(progress.units.map((unit) => [unit.id, unit]));
  for (const unit of course.plan.units) {
    for (const need of unit.needs) {
      const [a, b] = [spots.get(need), spots.get(unit.id)];
      if (!a || !b) continue;
      world.append(svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: "lx-map-link", "data-optional": String(Boolean(unit.optional)), "data-open": String(byId.get(need)?.state === "done") }));
    }
  }
  for (const unit of progress.units) {
    const [x, y] = spots.get(unit.id);
    const isHere = unit === here;
    const mark = svgEl(
      "g",
      { class: "lx-map-unit", "data-unit": unit.id, "data-state": unit.state, "data-here": String(isHere), "data-optional": String(unit.optional), transform: `translate(${x} ${y})`, tabindex: "0", role: "button", "aria-label": t("study.learn.unitMark", { title: unit.title, place: placeName(now, unit), state: STATE_NAME[unit.state]() }) },
      isHere ? svgEl("circle", { r: 22, class: "lx-map-halo" }) : null,
      svgEl("circle", { r: isHere ? 13 : 10, class: "lx-map-dot" }),
      unit.state === "done" ? svgEl("path", { d: "M-5 0l3.5 3.5L5-4", class: "lx-map-tick" }) : null,
      svgEl("text", { x: 18, y: 1, class: "lx-map-place" }, placeName(now, unit)),
      svgEl("text", { x: 18, y: 16, class: "lx-map-title" }, unit.title),
    );
    world.append(mark);
  }
  let view = null;
  const apply = () => svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
  const fit = () => {
    const box = svg.getBoundingClientRect();
    const aspect = box.width && box.height ? box.width / box.height : 390 / 470;
    view = view ? clampView({ ...view, h: view.w / aspect }, frame) : startView(frame, spots.get(here.id), aspect);
    apply();
  };
  // Pixels on the screen to units of the map.
  const scale = () => view.w / (svg.getBoundingClientRect().width || 1);
  const toMap = (clientX, clientY) => {
    const box = svg.getBoundingClientRect();
    return [view.x + (clientX - box.left) * scale(), view.y + (clientY - box.top) * scale()];
  };
  const pointers = new Map();
  let moved = 0;
  let pinch = null;
  svg.addEventListener("pointerdown", (event) => {
    svg.setPointerCapture?.(event.pointerId);
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    moved = 0;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { distance: Math.hypot(a[0] - b[0], a[1] - b[1]) };
    }
  });
  svg.addEventListener("pointermove", (event) => {
    const last = pointers.get(event.pointerId);
    if (!last || !view) return;
    const nowAt = [event.clientX, event.clientY];
    pointers.set(event.pointerId, nowAt);
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch.distance > 0) view = zoomView(view, distance / pinch.distance, toMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), frame);
      pinch.distance = distance;
      moved += 10;
    } else if (pointers.size === 1) {
      const dx = nowAt[0] - last[0];
      const dy = nowAt[1] - last[1];
      moved += Math.abs(dx) + Math.abs(dy);
      view = panView(view, -dx * scale(), -dy * scale(), frame);
    }
    apply();
  });
  const release = (event) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = null;
    if (event.type === "pointerup" && moved < 8) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.("[data-unit]");
      if (target) onUnit(byId.get(target.getAttribute("data-unit")));
    }
  };
  svg.addEventListener("pointerup", release);
  svg.addEventListener("pointercancel", release);
  svg.addEventListener("keydown", (event) => {
    const target = event.target.closest?.("[data-unit]");
    if (target && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onUnit(byId.get(target.getAttribute("data-unit")));
    }
  });
  svg.addEventListener(
    "wheel",
    (event) => {
      if (!view) return;
      event.preventDefault();
      view = zoomView(view, event.deltaY < 0 ? 1.15 : 1 / 1.15, toMap(event.clientX, event.clientY), frame);
      apply();
    },
    { passive: false },
  );
  const middle = () => [view.x + view.w / 2, view.y + view.h / 2];
  const control = (name, label, act) => el("button", { type: "button", class: "lx-map-control", "aria-label": label, onclick: () => (act(), apply()) }, icon(name));
  const controls = el(
    "div",
    { class: "lx-map-controls" },
    control("plus", t("study.learn.zoomIn"), () => (view = zoomView(view, 1.4, middle(), frame))),
    control("minus", t("study.learn.zoomOut"), () => (view = zoomView(view, 1 / 1.4, middle(), frame))),
    control("target", t("study.learn.whereIAm"), () => (view = startView(frame, spots.get(here.id), view.w / view.h))),
  );
  const box = el("div", { class: "lx-map-box" }, svg, controls);
  new ResizeObserver(() => fit()).observe(box);
  return { node: box, here };
}

// The card under the map: where you are, what's next, Open.
function hereCard(now, unit, onUnit) {
  const next = unit.stops.find((stop) => !stop.done && stop.ready);
  return el(
    "div",
    { class: "lx-learn-here" },
    tierBadge(unit.tier, { size: 36 }),
    el(
      "div",
      { class: "lx-learn-here-text" },
      el("span", { class: "lx-learn-here-kicker" }, t("study.learn.youAreIn", { place: placeName(now, unit) })),
      el("span", { class: "lx-learn-here-title" }, unit.title),
      el("span", { class: "lx-learn-here-next" }, next ? (stopSub(next, now) ? t("study.learn.nextWhere", { title: titleOf(next), where: stopSub(next, now) }) : t("study.learn.next", { title: titleOf(next) })) : t("study.learn.restComing")),
    ),
    ui.button(t("study.learn.open"), { variant: "go", onclick: () => onUnit(unit) }),
  );
}

// ---------- the path view ----------

function pathView(now) {
  return el(
    "div",
    { class: "lx-learn-path" },
    ...now.progress.units.map((unit) =>
      el(
        "section",
        { class: "lx-learn-unit", "data-state": unit.state, "data-optional": String(unit.optional) },
        unitHead(now, unit),
        unit.state === "locked" ? [el("p", { class: "lx-unit-wait" }, t("study.learn.lockedNeeds")), unitActions(now, unit)] : [el("p", { class: "lx-unit-cando" }, el("b", {}, t("study.learn.canDoLead")), " ", unit.canDo), stopList(unit, now), unitActions(now, unit)],
      ),
    ),
  );
}

// ---------- the page ----------

/** Draws the Learn tab for the course here; null when the language has no course (the path page stays). */
export function learnPage(page) {
  const now = courseNow();
  if (!now) return null;
  let layer = null;
  const onUnit = (unit) => {
    layer?.lxClose?.({ animate: false });
    layer = openPanel(now, unit);
  };
  const body = el("div", { class: "lx-learn-body" });
  const show = (which) => {
    keepView(which);
    if (which === "path") body.replaceChildren(pathView(now));
    else {
      const map = mapView(now, onUnit);
      body.replaceChildren(map.node, hereCard(now, map.here, onUnit));
    }
  };
  const which = readView();
  page.replaceChildren(
    el(
      "div",
      { class: "lx-learn" },
      ui.segmented([["map", t("study.learn.map")], ["path", t("study.learn.path")]], which, show, t("study.learn.viewLabel")),
      body,
      ui.group(null, [ui.listRow({ icon: "cards", title: t("study.learn.moreWays"), href: "#study/more" })]),
    ),
  );
  show(which);
  return { title: t("study.learn.title"), dispose: () => layer?.lxClose?.({ animate: false }) };
}

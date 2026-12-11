// The Learn map's rules: which units are open, which are done, what a learner has learned, and what comes next
// (strategy "The Learn map"; the plan is course-plan.js's, checked first). Pure: what's done is handed in (lessonDone, the
// units tested out), so the app, the tests and simulated learners use the same rules. Not wired into the app's path yet:
// the map on screen (phase 1, step 6) reads these.
//
//   unitStates(plan, { lessonDone, testedOut }) → Map(id → "done" | "open" | "locked")
//     done    every lesson of it is done, or it was tested out
//     open    not done, and every unit it needs is done (the start always is)
//     locked  something it needs isn't done yet. A locked unit can still be tested out at any time (testOut).
//   nextUnit(plan, states) → the unit to suggest next: the first open required unit in the plan's order, else the first
//     open optional one, else null (all done)
//   withAncestors(plan, ids) → those units and every unit they need, further back too (a placement marks a set of units
//     known: knowing a unit means knowing what it builds on)
//   learnedFrom(plan, packs, doneIds) → { words, phrases } the done units taught: what a lesson's wrong choices may come from,
//     with the lesson's own
//   unitItems(plan, packs, id) → { words, phrases, sentences } a unit teaches: what a test-out puts down as known (at a
//     medium memory, checked soon in Practice)

import { ancestors } from "./course-plan.js";

const byIdOf = (plan) => new Map(plan.units.map((unit) => [unit.id, unit]));
const needsOf = (byId) => (unit) => unit.needs.filter((id) => byId.has(id));

/** Map(id → "done" | "open" | "locked"); see the top of this file. */
export function unitStates(plan, { lessonDone = () => false, testedOut = new Set() } = {}) {
  const done = new Set(plan.units.filter((unit) => testedOut.has(unit.id) || unit.lessons.every((ref) => lessonDone(ref))).map((unit) => unit.id));
  const states = new Map();
  for (const unit of plan.units) {
    if (done.has(unit.id)) states.set(unit.id, "done");
    else states.set(unit.id, unit.needs.every((id) => done.has(id)) ? "open" : "locked");
  }
  return states;
}

/** The unit to suggest next, or null when every unit is done. */
export function nextUnit(plan, states) {
  const open = plan.units.filter((unit) => states.get(unit.id) === "open");
  return open.find((unit) => !unit.optional) ?? open[0] ?? null;
}

/** Those unit ids and every unit they need, further back too. */
export function withAncestors(plan, ids) {
  const byId = byIdOf(plan);
  const all = new Set();
  for (const id of ids) {
    if (!byId.has(id)) continue;
    all.add(id);
    for (const back of ancestors(id, byId, needsOf(byId))) all.add(back);
  }
  return all;
}

/** { words, phrases, sentences } unit `id` teaches, from its lessons in the packs. */
export function unitItems(plan, packs, id) {
  const unit = byIdOf(plan).get(id);
  const words = new Set();
  const phrases = new Set();
  const sentences = [];
  for (const ref of unit?.lessons ?? []) {
    const [packId, lessonId] = ref.split("/");
    const lesson = packs[packId]?.lessons?.find((l) => l.id === lessonId);
    for (const word of lesson?.words ?? []) words.add(word.lemma);
    for (const phrase of lesson?.phrases ?? []) phrases.add(phrase);
    for (const item of lesson?.items ?? []) sentences.push(`${packId}/${item}`);
  }
  return { words, phrases, sentences };
}

/** { words, phrases } the done units taught. */
export function learnedFrom(plan, packs, doneIds) {
  const words = new Set();
  const phrases = new Set();
  for (const id of doneIds) {
    const taught = unitItems(plan, packs, id);
    for (const w of taught.words) words.add(w);
    for (const p of taught.phrases) phrases.add(p);
  }
  return { words, phrases };
}

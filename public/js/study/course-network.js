// The Learn map's rules: which units are open, which are done, what a learner has learned, and what comes next
// (strategy "The Learn map"; the plan is course-plan.js's, checked first). Pure: what's done is handed in (stopDone, the
// units tested out), so the app, the tests and simulated learners use the same rules. course-progress.js reads them for a learner;
// the map on screen (phase 1, milestone 2, step 3) shows what it gives.
//
//   stopKey(unit, stop) → the key a stop's progress is kept under: "lesson:<pack>/<lesson>", "story:<pack>/<story>",
//     "speaking:<pack>/<task>", "speed:<unit id>", "test:<unit id>"
//   unitStates(plan, { stopDone, testedOut }) → Map(id → "done" | "open" | "locked")
//     done    every stop of its path is done, its unit test last, or it was tested out (Rafael, 13 Dec 2026: the whole path
//             opens the next places)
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
//   courseUnitTier(tiers) → a unit's tier (0–8) from its items' tiers (progress.js unitState's tier, 0 for one never tested):
//     the highest tier that UNIT_TIER_SHARE of its items have reached (Rafael, 13 Dec 2026), so one slipped word doesn't sink it

import { ancestors, lessonsOf, stopKind } from "./course-plan.js";

/** The share of a unit's items that must have reached a tier for the unit to wear it. */
export const UNIT_TIER_SHARE = 0.8;

/** A unit's tier from its items' tiers; see the top of this file. */
export function courseUnitTier(tiers) {
  if (!tiers.length) return 0;
  const sorted = [...tiers].sort((a, b) => b - a);
  return sorted[Math.ceil(tiers.length * UNIT_TIER_SHARE) - 1];
}

const byIdOf = (plan) => new Map(plan.units.map((unit) => [unit.id, unit]));
const needsOf = (byId) => (unit) => unit.needs.filter((id) => byId.has(id));

/** The key a stop's progress is kept under; see the top of this file. */
export function stopKey(unit, stop) {
  const kind = stopKind(stop);
  return kind === "speed" || kind === "test" ? `${kind}:${unit.id}` : `${kind}:${stop[kind]}`;
}

/** Map(id → "done" | "open" | "locked"); see the top of this file. */
export function unitStates(plan, { stopDone = () => false, testedOut = new Set() } = {}) {
  const done = new Set(plan.units.filter((unit) => testedOut.has(unit.id) || unit.path.every((stop) => stopDone(stopKey(unit, stop)))).map((unit) => unit.id));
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
  for (const ref of lessonsOf(unit)) {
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

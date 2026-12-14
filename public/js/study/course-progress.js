// Where a learner is in a course: each unit of the Learn map with its state, its tier and its stops, and the stop to take next
// (strategy "The Learn map", "Unit tiers"; Rafael, 13 Dec 2026). Pure: what the learner has done is handed in, so the map, the tests and
// simulated learners read the same answer. The rules themselves are course-network.js's (states, stop keys, a unit's tier).
//
// courseProgress(course, { packs, stopDone, itemTier, testedOut }) → { units, current, next }
//   course     a checked course (course-bundle.js checkCourseFile): its plan's units in order
//   packs      the packs its stops are in ({ id: pack }): their lessons', stories' and tasks' titles, and a unit's items
//   stopDone   (key) → whether a stop is done (course-network.js stopKey: "lesson:<pack>/<lesson>", "speed:<unit>", …)
//   itemTier   (item) → an item's tier, 0–8 (0 never tested): "w:<word>" for a word, "c:<phrase>" for a phrase (progress.js's keys)
//   testedOut  the units tested out (a Set of ids)
// Each unit: { id, title, canDo, place, optional, state ("done" | "open" | "locked"), tier, items, stops, next }
//   tier       its items' tier by the 80% rule (courseUnitTier), from its lessons' words and phrases; items: how many
//   stops      each { kind, key, ref, title (its pack's, or null: the screen names it), done, ready }; ready: false for a kind the app can't play yet (READY_KINDS), shown as coming
//   next       the first stop of its path not done yet, or null when all are
// current: the unit to go on with (course-network.js nextUnit: the first open required unit, else an open optional one), or null when every
// unit is done; next: its next stop that the app can play, or null.

import { courseUnitTier, nextUnit, stopKey, unitItems, unitStates } from "./course-network.js";
import { stopKind } from "./course-plan.js";

/** The kinds of stop the app can play (all of them since 13 Dec 2026: study/stop-page.js plays the story, the speed round, the speaking
 * task and the unit test). A kind added to the course format later is shown as coming until it's here. */
export const READY_KINDS = new Set(["lesson", "story", "speaking", "speed", "test"]);

const SECTION = { lesson: "lessons", story: "stories", speaking: "tasks" };
// A stop's own title, from its pack (a lesson's, a story's); null for a kind whose stops are named by the screen (a speaking task, the speed
// round, the unit test), so every word shown goes through the translation system.
function titleOf(packs, kind, ref) {
  if (!SECTION[kind]) return null;
  const [packId, id] = ref.split("/");
  return packs[packId]?.[SECTION[kind]]?.find((one) => one.id === id)?.title ?? null;
}

/** { units, current, next } for a course; see the top of this file. */
export function courseProgress(course, { packs = {}, stopDone = () => false, itemTier = () => 0, testedOut = new Set() } = {}) {
  const plan = course.plan;
  const done = (key) => Boolean(stopDone(key));
  const states = unitStates(plan, { stopDone: done, testedOut });
  const units = plan.units.map((unit) => {
    const stops = unit.path.map((stop) => {
      const kind = stopKind(stop);
      const key = stopKey(unit, stop);
      const ref = SECTION[kind] ? stop[kind] : null;
      return { kind, key, ref, title: titleOf(packs, kind, ref), done: done(key), ready: READY_KINDS.has(kind) };
    });
    const { words, phrases } = unitItems(plan, packs, unit.id);
    const items = [...[...words].map((w) => `w:${w}`), ...[...phrases].map((p) => `c:${p}`)];
    return {
      id: unit.id,
      title: unit.title,
      canDo: unit.canDo,
      place: unit.place,
      optional: Boolean(unit.optional),
      state: states.get(unit.id),
      tier: courseUnitTier(items.map((item) => itemTier(item))),
      items: items.length,
      stops,
      next: stops.find((stop) => !stop.done) ?? null,
    };
  });
  const currentPlan = nextUnit(plan, states);
  const current = currentPlan ? units.find((unit) => unit.id === currentPlan.id) : null;
  const next = current?.stops.find((stop) => !stop.done && stop.ready) ?? null;
  return { units, current, next };
}

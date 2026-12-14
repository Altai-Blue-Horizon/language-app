// The course on this device as the learner stands in it now: what the Learn map and its path view draw. It joins the kept course
// (study/course.js), the library's packs here (packs.js coursePacks), the lessons as the path lays them out (path.js) and the learner's
// memory (progress.js), and hands them to course-progress.js's rules. No course for the language (one without a course plan yet, as
// Kazakh's starter): null, and Learn keeps the path page.
//
//   courseNow(now) → { course, packs, progress, met } or null
//     progress   course-progress.js courseProgress: each unit's state, tier and stops, the unit to go on with and its next stop
//     met        Map("<pack>/<lesson>" → { met, total }): how many of a lesson's new things the learner has met (strategy: progress shown
//                as what memory backs; Rafael, 13 Dec 2026: "no idea where I stand in the Ciao lesson")

import { courseFor } from "./course.js";
import { coursePacks } from "./packs.js";
import { courseProgress } from "./course-progress.js";
import { learning } from "./learning.js";
import { pathLessons } from "./path.js";
import { lessonFinished } from "./plan.js";
import { record, unitEvidence, unitState } from "./progress.js";

/** The course as the learner stands in it now, or null; see the top of this file. */
export function courseNow(now = Date.now()) {
  const lang = learning();
  const packs = coursePacks(lang);
  const course = courseFor(lang, packs);
  if (!course) return null;
  const lessons = new Map(pathLessons().map((lesson) => [lesson.id, lesson]));
  const met = new Map();
  for (const lesson of lessons.values()) {
    const own = (lesson.things ?? []).filter((thing) => !thing.formOnly);
    if (!own.length) continue;
    met.set(lesson.id, { met: own.filter((thing) => !unitState(thing.unit, { lang, now }).isNew).length, total: own.length });
  }
  const stopDone = (key) => {
    const [kind, ref] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
    if (kind === "lesson") {
      const lesson = lessons.get(ref);
      return Boolean(lesson && lessonFinished(lesson, now));
    }
    return stopDoneHere(key, lang);
  };
  const itemTier = (item) => {
    const state = unitState(item, { lang, now });
    return state.isNew ? 0 : state.tier;
  };
  // The unit test passed, as its last stop or to skip the unit (strategy: one unit test, met in three places): the unit is done either way.
  const testedOut = new Set(course.plan.units.filter((unit) => stopDoneHere(`test:${unit.id}`, lang)).map((unit) => unit.id));
  const progress = courseProgress(course, { packs, stopDone, itemTier, testedOut });
  return { course, packs, progress, met };
}

// ---------- stops other than lessons: from the evidence ----------
//
// A story read with its questions answered, a speed round run, a speaking task done or the unit test passed is an answer like any other:
// a row in the evidence (progress.js record), so it syncs with the rest and nothing is stored as the truth beside it. Its unit is
// "stop:<key>" (course-network.js stopKey), outcome "met": no memory, no tier, only that it was done. A lesson's own done-ness is the
// lesson's (plan.js lessonFinished).

export const STOP_PREFIX = "stop:";
/** Whether a learner has finished a stop (its key), lessons aside. */
export const stopDoneHere = (key, lang = learning()) => unitEvidence(`${STOP_PREFIX}${key}`, lang).length > 0;
/** Records a stop finished, with the activity it was (a story, a speed round, a speaking task, the unit test) and, for a test, its score. */
export function finishStop(key, { activity, score = null, lang = learning() } = {}) {
  record([{ concept: `${STOP_PREFIX}${key}`, outcome: "met", test: "self", skill: "read", activity, lang, ...(score ? { score } : {}) }]);
}

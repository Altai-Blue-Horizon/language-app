// The Vocabulary hub on this device (strategy, "The first launch"): the word sets of the language being learned (vocab/sets.js, from its
// kept course and the library's packs, with ARASAAC's pictures) and the learner's word memories (vocab/memory.js, from the evidence). What the
// hub's pages and sessions draw from. Worked out again only when what it rests on changes (the evidence's version, the packs, the pictures).

import { learning } from "../study/learning.js";
import { courseFor } from "../study/course.js";
import { coursePacks } from "../study/packs.js";
import { allEvidence, evidenceVersion } from "../study/progress.js";
import { loadWordPictures, picturesOf } from "../study/pictures.js";
import { dayKey } from "../know/streak.js";
import { dayNumber } from "../study/scheduler.js";
import { realWords, wordSets } from "./sets.js";
import { counts, setTier, wordMemories } from "./memory.js";

let setsKept = null; // { lang, packs, course, withPictures, units, sets, byUnit, setOf, isWord, pool }
let memoriesKept = null; // { version, memories }

/**
 * The language's word sets, or null while it has no course here: { units (the course's, each with its sets), sets, byUnit (unit → thing), setOf (unit → set), isWord, pool (every
 * thing: where wrong choices come from) }.
 */
export function hubSets(lang = learning()) {
  const packs = coursePacks(lang);
  const course = courseFor(lang, packs);
  if (!course) return null;
  const pack = Object.values(packs).find((one) => one.lessons?.length && course.plan.units.some((unit) => unit.path.some((stop) => stop.lesson?.startsWith(`${one.id}/`))));
  if (!pack) return null;
  if (setsKept?.lang === lang && setsKept.packs === packs && setsKept.course === course) return setsKept;
  const sets = wordSets(pack, course.plan, picturesOf);
  const byUnit = new Map();
  const setOf = new Map();
  for (const set of sets)
    for (const thing of set.things) {
      byUnit.set(thing.unit, thing);
      setOf.set(thing.unit, set);
    }
  const withPictures = sets.some((set) => set.things.some((thing) => thing.picture || thing.cardPicture));
  // The course's units, in order, each with its place's name and its word sets (the Map's path).
  const units = course.plan.units.map((unit, i) => ({ id: unit.id, n: i + 1, title: unit.title, canDo: unit.canDo ?? "", place: course.places?.[unit.place]?.name ?? unit.place, sets: sets.filter((set) => set.unit === unit.id) }));
  setsKept = { lang, packs, course, withPictures, units, sets, byUnit, setOf, isWord: realWords(pack), pool: [...byUnit.values()] };
  return setsKept;
}

/**
 * The language's pictures (study/pictures.js), which come after the app's start: once they're in, the sets are made again with them.
 * Resolves when they're in (or couldn't come).
 */
export async function hubPictures(lang = learning()) {
  await loadWordPictures(lang).catch(() => {});
  if (setsKept?.lang === lang && !setsKept.withPictures) setsKept = null;
}

/** Every planted word's memory (Map unit → memory.js memory), from the hub's own answers in the language being learned. */
export function hubMemories(lang = learning()) {
  const version = `${lang}:${evidenceVersion()}`;
  if (memoriesKept?.version === version) return memoriesKept.memories;
  const memories = wordMemories(allEvidence().filter((row) => (row.lang ?? "nl") === lang));
  memoriesKept = { version, memories };
  return memories;
}

/** The learner's day now (scheduler.js dayNumber), as the hub counts what's due. */
export const today = (now = Date.now()) => dayNumber(now, dayKey(now));

/** The hub's numbers: { recall, learned, due }. */
export const hubCounts = (memories = hubMemories(), now = Date.now()) => counts(memories, today(now));

/** A set's numbers: { learned (planted), total, tier (its weakest word's; 0 while one isn't planted) }. */
export function setNumbers(set, memories = hubMemories()) {
  const units = set.things.map((thing) => thing.unit);
  return { learned: units.filter((unit) => memories.has(unit)).length, total: units.length, tier: setTier(units, memories) };
}

/** The set to learn next: the first in the course's order with a word not planted yet (null when every one is). */
export const nextSet = (sets, memories = hubMemories()) => sets.find((set) => set.things.some((thing) => !memories.has(thing.unit))) ?? null;

// The questions of the Vocabulary hub (strategy, "The first launch": recognise → find it → recall), made for one word or phrase.
// A thing: { unit, text, also?, means, picture?, phrase? }: how it's written, other right ways to write it (with its article), its English,
// its picture when that may be the question. Pure and seeded: the same word, level and try make the same question.

export const RECOGNISE = 0;
export const FIND = 1;
export const RECALL = 2;
/** A choice (which only teaches) has this many options: the right one and 3 that can't also be right. */
export const LEAST_OPTIONS = 4;

export const seeded = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const mixed = (list, seed, name = String) => [...list].map((one, i) => [seeded(`${seed}:${name(one)}:${i}`), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);

// An English meaning as its senses: what's in brackets is a remark, and / , ; part them ("Hi / Bye"); "to", "the" and "a" say nothing.
const sensesOf = (means) => String(means).replace(/\([^)]*\)/g, " ").split(/[/,;=]/).map((one) => one.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").trim().replace(/^(?:to|the|a|an) /, "")).filter(Boolean);
const known = new Map(); // means → its senses: the same few hundred are asked for at every question
const senses = (means) => known.get(means) ?? (known.set(means, new Set(sensesOf(means))), known.get(means));
/** Whether two things could both be the answer to one question: the same English sense, written the same, or the same picture. */
export function confusable(a, b) {
  if (a.text.toLowerCase() === b.text.toLowerCase() || (a.picture && a.picture === b.picture)) return true;
  const mine = senses(a.means);
  for (const one of senses(b.means)) if (mine.has(one)) return true;
  return false;
}

// Further than any set is long, so choices come from all over the course; a prime, so the steps reach every word (by ones in a pool that is a multiple of it).
const STEP = 211;
/** Three wrong choices for a thing from the pool, none that could be right and no two alike; those of its own kind first. Null when there aren't 3. */
export function wrongChoices(thing, pool, seed, { pictured = false } = {}) {
  const out = [];
  // The pool walked from a place the seed picks, in steps that reach all of it: the whole course is never sorted for one question.
  const start = seeded(seed) % pool.length;
  const step = pool.length % STEP ? STEP : 1;
  for (const own of [true, false])
    for (let k = 0, i = start; k < pool.length; k++, i = (i + step) % pool.length) {
      const one = pool[i];
      if ((Boolean(one.phrase) === Boolean(thing.phrase)) !== own || one.unit === thing.unit || (pictured && !one.picture)) continue;
      if (confusable(one, thing) || out.some((other) => confusable(one, other))) continue;
      out.push(one);
      if (out.length === LEAST_OPTIONS - 1) return out;
    }
  return null;
}

// Tiles to build it from: a phrase's words, a word's letters, and two that don't belong.
function tilesOf(thing, pool, seed) {
  const words = thing.text.split(/\s+/);
  const byWord = words.length > 1;
  const parts = byWord ? words : [...thing.text];
  const start = seeded(seed) % pool.length;
  const near = [...pool.slice(start, start + 12), ...pool.slice(0, 12)]; // where the odd tiles come from
  const others = byWord
    ? near.flatMap((one) => (one.unit === thing.unit ? [] : one.text.split(/\s+/)))
    : near.flatMap((one) => [...one.text]).filter((one) => /\p{L}/u.test(one));
  const here = new Set(parts.map((one) => one.toLowerCase()));
  const extra = [...new Set(mixed(others, `${seed}:extra`).filter((one) => !here.has(one.toLowerCase())))].slice(0, 2);
  return { by: byWord ? "word" : "letter", parts, tiles: mixed([...parts, ...extra], seed) };
}

/**
 * The question on a thing at a level: { kind, unit, level, from: "word" | "sound" | "means" | "picture", options?, tiles?, parts? }.
 *   recognise: pick-picture, pick-means (from the word, or its sound);
 *   find it:   pick-word, build (from its meaning or picture);
 *   recall:    type (from its meaning or picture, or its sound), say (where speaking is on).
 * n: how often this thing was asked, so the exercise changes each time. sound, speaking: what this phone and the learner's settings allow.
 * only: { kinds?, froms? }, the exercises a session wants here (learn.js: recognise once from the word, once from its sound; typed never from
 * its sound while learning); where none of them can be made, any other of the level.
 */
export function makeQuestion(thing, level, pool, { n = 0, seed = "", sound = true, speaking = false, only = null } = {}) {
  const key = `${seed}:${thing.unit}:${level}:${n}`;
  const turn = (choices) => choices[(seeded(`${seed}:${thing.unit}:${level}`) + n) % choices.length];
  const choice = (kind, from, others) => ({ kind, unit: thing.unit, level, from, options: mixed([thing, ...others], `${key}:options`, (one) => one.unit).map((one) => one.unit) });
  const ways = [];
  if (level === RECOGNISE) {
    const pictures = thing.picture ? wrongChoices(thing, pool, key, { pictured: true }) : null;
    const words = wrongChoices(thing, pool, key);
    for (const from of sound ? ["word", "sound"] : ["word"]) {
      if (pictures) ways.push(() => choice("pick-picture", from, pictures));
      if (words) ways.push(() => choice("pick-means", from, words));
    }
  } else if (level === FIND) {
    const words = wrongChoices(thing, pool, key);
    const asks = thing.picture ? ["means", "picture"] : ["means"];
    for (const from of asks) {
      if (words) ways.push(() => choice("pick-word", from, words));
      // A word of one or two letters is nothing to build.
      if ([...thing.text].length > 2) ways.push(() => ({ kind: "build", unit: thing.unit, level, from, ...tilesOf(thing, pool, key) }));
      // Said right can stand in for a find-it answer (strategy, Learning a set), where speaking is on.
      if (speaking && from === "means") ways.push(() => ({ kind: "say", unit: thing.unit, level, from }));
    }
  }
  if (level === RECALL || !ways.length) {
    // Where no fair choice can be made at an easier level, the word is typed, at that level still (so it doesn't count as one of the typings
    // that plant a word: memory.js) and never from its sound.
    const asks = [...(thing.picture ? ["means", "picture"] : ["means"]), ...(sound && level === RECALL ? ["sound"] : [])];
    for (const from of asks) ways.push(() => ({ kind: "type", unit: thing.unit, level, from }));
    if (speaking) for (const from of asks.filter((one) => one !== "sound")) ways.push(() => ({ kind: "say", unit: thing.unit, level: RECALL, from }));
  }
  if (only) {
    const fits = (way) => {
      const q = way();
      return (!only.kinds || only.kinds.includes(q.kind)) && (!only.froms || only.froms.includes(q.from));
    };
    const wanted = ways.filter(fits);
    if (wanted.length) return turn(wanted)();
  }
  return turn(ways)();
}

// The reviews and "Test me on this set" in the Vocabulary hub (strategy, "The first launch": Reviews; Skipping known words).
//
// A review: the due words, the most likely forgotten first, each asked at the stage (tiers 1–2 recognise, 3–4 find it, 5 and up recall) of
// the next tier it can reach today, the exercise turning within the stage. A miss shows the answer (the screen), drops the tier one step
// (memory.js, from the row), and the word comes back later in the same review, typed, until it's typed right.
// Test me: each word of a set not planted yet, typed once from its meaning; right plants it at tier 5, wrong leaves it to be learned.
//
// No screen and no storage here, as in learn.js: the screen shows ask()'s question and records the rows answer() gives back. Pure.

import { RECALL_FROM, TIERS, provenBy } from "./memory.js";
import { sessionTurns } from "./turns.js";
import { dayNumber } from "../study/scheduler.js";
import { judgeAnswer, poolOf } from "./judge.js";
import { FIND, RECALL, RECOGNISE, makeQuestion } from "./questions.js";
import { REST } from "./learn.js";

export const REVIEW_SIZES = [10, 20, 50, Infinity];
export const DEFAULT_REVIEW = 20;

/** The first tier asked at "find it" (strategy: tiers 1–2 recognise, 3–4 find it, 5 and up recall). */
export const FIND_FROM = 3;
/** The stage a tier is asked at. */
export const stageOf = (tier) => (tier >= RECALL_FROM ? RECALL : tier >= FIND_FROM ? FIND : RECOGNISE);
/**
 * The tier a word is going for today: the next one up, once enough days have passed to prove it (memory.js), else its own. A review asks at
 * that tier's stage, so a word at tier 4 that a week has passed for is typed: only recall can prove tier 5.
 */
export const goingFor = (memory, today) => Math.max(memory.tier, Math.min(memory.tier + 1, TIERS, provenBy(today - (memory.lastDay ?? today))));

/** The units due on the learner's day (now, day: the moment and its day key; memories: memory.js wordMemories), the most likely forgotten first. */
export function dueWords(memories, now, day = null) {
  const today = dayNumber(now, day);
  return [...memories.values()]
    .filter((memory) => memory.dueDay <= today)
    .map((memory) => [memory.recall(now), memory.unit])
    .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1))
    .map(([, unit]) => unit);
}

// A session in which each word is asked once and, after a miss, typed again until it's typed right (Test me: once, right or wrong).
// first(word, speaking): a word's first question.
function session(things, first, { all, isWord, speaking, activity = null }) {
  const words = things.map((thing) => ({ thing, repair: false, done: false, from: 0, n: 0 }));
  const results = new Map(); // unit → its first answer's result: right or wrong
  // In order, but a word that missed waits for others; alone, it comes at once.
  const choose = (asked, last) => {
    const open = words.filter((word) => !word.done);
    return open.find((one) => one.from <= asked && one !== last) ?? open.find((one) => one !== last) ?? open[0] ?? null;
  };
  const questionOf = (word, says) => (word.repair ? { kind: "type", unit: word.thing.unit, level: RECALL, from: "means", help: "answer" } : first(word, says && !word.unheard));
  const turns = sessionTurns({ choose, questionOf, speaking });

  /** As learn.js answer: { result, rows, right, first } (first: whether this was the word's first answer of the session, the one that counts for it). */
  function answer(given) {
    const now = turns.current();
    if (!now) throw new Error("there is no question to answer");
    const { word, question } = now;
    const { thing } = word;
    const firstTime = !results.has(thing.unit);
    const reply = (result, rows = []) => ({ result, rows, right: thing.text, first: firstTime });
    const judged = judgeAnswer(question, thing, given, { tried: now.tried, pool: all, isWord });
    if (!judged.final) {
      turns.retry();
      return reply(judged.result, judged.fields ? [judged.fields] : []);
    }
    word.n++;
    if (judged.result === "unchecked") {
      // Couldn't check: nothing moves; the word comes again later, not spoken this time.
      word.unheard = true;
      turns.next(word, REST.right);
      return reply("unchecked");
    }
    if (firstTime) results.set(thing.unit, judged.result);
    if (judged.result === "right" || activity) {
      word.done = true;
      turns.next(word);
    } else {
      word.repair = true;
      turns.next(word, REST.miss);
    }
    return reply(judged.result, [judged.fields]);
  }

  return {
    ask: turns.ask,
    answer,
    skipSpeaking: turns.skipSpeaking,
    done: () => words.every((word) => word.done),
    /** Each word's first answer: { right: [units], wrong: [units] } (for the end: the right ones climbed or held, the wrong ones dropped one). */
    results: () => ({ right: things.filter((one) => results.get(one.unit) === "right").map((one) => one.unit), wrong: things.filter((one) => results.get(one.unit) === "wrong").map((one) => one.unit) }),
  };
}

/**
 * A review of `things` (the due words, in dueWords' order, as many as chosen), each at the stage of the tier it's going for (goingFor; memories:
 * Map unit → memory; now and day: the moment and the learner's day key).
 * Returns { ask, answer, skipSpeaking, done, results }.
 */
export function reviewSession(things, memories, { now = Date.now(), day = null, pool = things, isWord = () => false, seed = "", sound = true, speaking = false } = {}) {
  const today = dayNumber(now, day);
  const all = poolOf(pool, things);
  const first = (word, says) => {
    const memory = memories.get(word.thing.unit);
    // n: the word's reviews so far, so the exercise changes from one review to the next.
    return makeQuestion(word.thing, stageOf(memory ? goingFor(memory, today) : 1), all, { n: (memory?.reviews ?? 0) + word.n, seed, sound, speaking: says, graded: true });
  };
  return session(things, first, { all, isWord, speaking });
}

/** How many more are due once a review of `size` is done (for "more due: continue?"); 0 when none. */
export const moreDue = (due, size) => Math.max(0, due.length - size);

/**
 * Test me on this set: each of `things` not planted yet (planted(unit)), typed once from its meaning. A right answer plants it at tier 5
 * (memory.js PASSED_ACTIVITIES); a wrong one shows the answer and leaves it to be learned. Returns { ask, answer, done, results }.
 */
export function testSet(things, planted, { pool = things, isWord = () => false } = {}) {
  const open = things.filter((one) => !planted(one.unit));
  const first = (word) => ({ kind: "type", unit: word.thing.unit, level: RECALL, from: "means", activity: "vocab-test-set" });
  return session(open, first, { all: poolOf(pool, open), isWord, activity: "vocab-test-set" });
}

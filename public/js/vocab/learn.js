// Learning a set in the Vocabulary hub (strategy, "The first launch", Learning a set): a batch of new words, each a card, then questions that
// get harder only when they're answered right: recognise → find it → recall. A miss steps back one level and the word comes again a few
// questions later. A word typed from memory is planted (vocab/memory.js, tier 1); when the whole batch is, the next one is offered.
//
// No screen and no storage here: the screen shows ask()'s question, gives the answer, and records the rows it gets back
// (progress.js record). Pure and seeded, so it runs in Node.

import { SOURCE } from "./memory.js";
import { judgeAnswer } from "./judge.js";
import { RECALL, RECOGNISE, makeQuestion } from "./questions.js";

export const BATCH_SIZES = [3, 5, 8, 10];
export const DEFAULT_BATCH = 5;
/** Other questions between two on the same word, where there are any: after a right answer, and after a miss. */
export const REST = { right: 2, miss: 3 };
/** Words on their way at once: the next card comes as soon as there are fewer, so two words never just take turns; one more when none has rested. */
export const OPEN = { least: 3, most: 4 };

/** The next batch of a set: its first words, in the set's order, that aren't planted yet ([] when all are). planted(unit): whether one is. */
export const nextBatch = (things, planted, size = DEFAULT_BATCH) => things.filter((one) => !planted(one.unit)).slice(0, size);

/**
 * A batch being learned. pool: the things wrong choices come from (the set's, and others of the course); isWord(text): a real word
 * (gradeTyped). Returns { ask(), answer(given), knowThis(), skipSpeaking(), done(), progress() }.
 */
export function learnBatch(things, { pool = things, isWord = () => false, seed = "", sound = true, speaking = false } = {}) {
  const words = things.map((thing) => ({ thing, level: null, n: 0, from: 0, planted: false })); // level null: its card not seen yet
  const of = (unit) => words.find((word) => word.thing.unit === unit);
  const byUnit = new Map([...pool, ...things].map((one) => [one.unit, one]));
  let asked = 0;
  let last = null;
  let now = null; // the question on the screen: { question, word, tried }
  let says = speaking;

  function pick() {
    const open = words.filter((word) => word.level !== null && !word.planted);
    const fresh = words.find((word) => word.level === null && !word.planted);
    if (fresh && open.length < OPEN.least) return fresh;
    const ready = open.filter((word) => word.from <= asked && word !== last).sort((a, b) => a.from - b.from);
    if (ready.length) return ready[0];
    if (fresh && open.length < OPEN.most) return fresh;
    // Nothing has rested long enough: the one that has waited longest, the last one asked only when it is alone.
    return open.filter((word) => word !== last).sort((a, b) => a.from - b.from)[0] ?? fresh ?? open[0] ?? null;
  }

  /** The question to show (the same one until it's answered), or null when the batch is planted. A card is { kind: "card", unit }. */
  function ask() {
    if (now) return now.question;
    const word = pick();
    if (!word) return null;
    const question = word.level === null ? { kind: "card", unit: word.thing.unit } : makeQuestion(word.thing, word.level, [...byUnit.values()], { n: word.n, seed, sound, speaking: says });
    now = { question, word, tried: false };
    return question;
  }

  const row = (word, fields) => ({ concept: word.thing.unit, source: SOURCE, ...fields });
  const rest = (word, others) => {
    word.from = asked + 1 + others;
    last = word;
    asked++;
    now = null;
  };
  const plant = (word) => {
    word.planted = true;
    last = word;
    asked++;
    now = null;
  };

  /**
   * The learner's answer: a card's is nothing, a choice's the unit picked, a build's the parts in order, typed text as it is, a spoken one
   * { heard } (text), or { heard: null } when nothing was understood. "I don't know" is null for every question.
   * Returns { result, rows, planted, right }: result "seen" (a card), "right", "wrong", "almost" (a typing slip: the same question again),
   * "form" or "other" (another form of it, or another word that means the same: the same question again, nothing recorded), "again" (speech not understood: one more try) or "unchecked" (not understood twice: nothing moves). rows: what to record.
   */
  function answer(given) {
    if (!now) throw new Error("there is no question to answer");
    const { question, word } = now;
    const { thing } = word;
    if (question.kind === "card") {
      word.level = RECOGNISE;
      rest(word, REST.right);
      return { result: "seen", rows: [row(word, { outcome: "met", test: "self", activity: "vocab-card" })], planted: false, right: thing.text };
    }
    const judged = judgeAnswer(question, thing, given, { tried: now.tried, pool: [...byUnit.values()], isWord });
    const { result } = judged;
    if (!judged.final) {
      now.tried = true;
      return { result, rows: judged.fields ? [row(word, judged.fields)] : [], planted: false, right: thing.text };
    }
    if (result === "unchecked") {
      // Couldn't check: nothing moves, and the word is asked again later, another way.
      word.n++;
      rest(word, REST.right);
      return { result, rows: [], planted: false, right: thing.text };
    }
    const rows = [row(word, judged.fields)];
    word.n++;
    if (result === "right") {
      if (question.level === RECALL) {
        plant(word);
        return { result, rows, planted: true, right: thing.text };
      }
      word.level = question.level + 1;
      rest(word, REST.right);
    } else {
      // "I know this", not known after all: from the start, its card seen.
      word.level = question.activity ? RECOGNISE : Math.max(RECOGNISE, question.level - 1);
      rest(word, REST.miss);
    }
    return { result, rows, planted: false, right: thing.text };
  }

  /** "I know this" on a word's card: typed once from its English, it's planted as passed (tier 5). Returns the question that checks it. */
  function knowThis() {
    if (now?.question.kind !== "card") throw new Error("I know this belongs to a word's card");
    now = { ...now, tried: false, question: { kind: "type", unit: now.question.unit, level: RECALL, from: "means", activity: "vocab-know-this" } };
    return now.question;
  }

  /** "Can't speak now": no more speaking in this batch; the spoken question on the screen becomes another. */
  function skipSpeaking() {
    says = false;
    if (now?.question.kind === "say") now = null;
    return ask();
  }

  return {
    ask,
    answer,
    knowThis,
    skipSpeaking,
    done: () => words.every((word) => word.planted),
    /** Each word and how far it is: null (its card to come), 0 recognise, 1 find it, 2 recall, "planted". */
    progress: () => words.map((word) => ({ unit: word.thing.unit, at: word.planted ? "planted" : word.level })),
  };
}

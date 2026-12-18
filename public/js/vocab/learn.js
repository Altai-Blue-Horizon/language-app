// Learning a set in the Vocabulary hub (strategy, "The first launch", Learning a set): a batch of new words, each a card, then questions that
// get harder only when they're answered right: recognise → find it → recall. A miss steps back one level and the word comes again a few
// questions later. A word typed from memory is planted (vocab/memory.js, tier 1); when the whole batch is, the next one is offered.
//
// No screen and no storage here: the screen shows ask()'s question, gives the answer, and records the rows it gets back
// (progress.js record). Pure and seeded, so it runs in Node.

import { answerRow, judgeAnswer, poolOf } from "./judge.js";
import { RECALL, RECOGNISE, makeQuestion } from "./questions.js";
import { sessionTurns } from "./turns.js";

export const BATCH_SIZES = [3, 5, 8, 10];
export const DEFAULT_BATCH = 5;
/** "A few questions later": other questions between two on the same word, where there are any, after a right answer and after a miss. */
export const REST = { right: 2, miss: 3 };
/** Words on their way at once, so that other questions can stand between two on one word: a card comes while there are fewer than `least`. */
export const OPEN = { least: 3, most: 4 };

/** The next batch of a set: its first words, in the set's order, that aren't planted yet ([] when all are). planted(unit): whether one is. */
export const nextBatch = (things, planted, size = DEFAULT_BATCH) => things.filter((one) => !planted(one.unit)).slice(0, size);

/**
 * A batch being learned. pool: the things wrong choices come from (the set's, and others of the course); isWord(text): a real word
 * (gradeTyped). Returns { ask(), answer(given), knowThis(), skipSpeaking(), done(), progress() }.
 */
export function learnBatch(things, { pool = things, isWord = () => false, seed = "", sound = true, speaking = false } = {}) {
  // level null: its card not seen yet. typeNext: said right at recall, so it's typed next (only typing plants a word).
  const words = things.map((thing) => ({ thing, level: null, n: 0, from: 0, planted: false, typeNext: false }));
  const all = poolOf(pool, things);

  function choose(asked, last) {
    const open = words.filter((word) => word.level !== null && !word.planted);
    const fresh = words.find((word) => word.level === null && !word.planted);
    if (fresh && open.length < OPEN.least) return fresh;
    const ready = open.filter((word) => word.from <= asked && word !== last).sort((a, b) => a.from - b.from);
    if (ready.length) return ready[0];
    if (fresh && open.length < OPEN.most) return fresh;
    // Nothing has rested long enough: the one that has waited longest, the last one asked only when it is alone.
    return open.filter((word) => word !== last).sort((a, b) => a.from - b.from)[0] ?? fresh ?? open[0] ?? null;
  }
  const questionOf = (word, says) => {
    if (word.level === null) return { kind: "card", unit: word.thing.unit };
    if (word.typeNext) return { kind: "type", unit: word.thing.unit, level: RECALL, from: "means" };
    return makeQuestion(word.thing, word.level, all, { n: word.n, seed, sound, speaking: says });
  };
  const turns = sessionTurns({ choose, questionOf, speaking });

  /**
   * The learner's answer: a card's is nothing, a choice's the unit picked, a build's the parts in order, typed text as it is, a spoken one
   * { heard } (text), or { heard: null } when nothing was understood. "I don't know" is null for every question.
   * Returns { result, rows, planted, right }: result "seen" (a card), "right", "wrong", "almost" (a typing slip: the same question again),
   * "again" (speech not understood: one more try) or "unchecked" (not understood twice: nothing moves). rows: what to record.
   */
  function answer(given) {
    const now = turns.current();
    if (!now) throw new Error("there is no question to answer");
    const { question, word } = now;
    const { thing } = word;
    const reply = (result, rows = [], planted = false) => ({ result, rows, planted, right: thing.text });
    if (question.kind === "card") {
      word.level = RECOGNISE;
      turns.next(word, REST.right);
      return reply("seen", [answerRow({ ...question, level: null }, { outcome: "met", test: "self", activity: "vocab-card" })]);
    }
    const judged = judgeAnswer(question, thing, given, { tried: now.tried, pool: all, isWord });
    if (!judged.final) {
      turns.retry();
      return reply(judged.result, judged.fields ? [judged.fields] : []);
    }
    word.n++;
    if (judged.result === "unchecked") {
      // Couldn't check: nothing moves, and the word is asked again later, another way.
      turns.next(word, REST.right);
      return reply("unchecked");
    }
    const rows = [judged.fields];
    // "I know this", typed wrong: its card was seen, and it's learned like the others, from the start.
    if (question.activity === "vocab-know-this" && judged.result === "wrong") rows.unshift(answerRow({ unit: thing.unit }, { outcome: "met", test: "self", activity: "vocab-card" }));
    if (judged.result === "right") {
      if (question.kind === "type") {
        word.planted = true;
        turns.next(word);
        return reply("right", rows, true);
      }
      // Said right at recall: typed next, since only typing plants a word.
      if (question.level === RECALL) word.typeNext = true;
      else word.level = question.level + 1;
      turns.next(word, REST.right);
      return reply("right", rows);
    }
    word.typeNext = false;
    word.level = question.activity === "vocab-know-this" ? RECOGNISE : Math.max(RECOGNISE, question.level - 1);
    turns.next(word, REST.miss);
    return reply("wrong", rows);
  }

  /** "I know this" on a word's card: typed once from its English, it's planted as passed (tier 5). Returns the question that checks it. */
  function knowThis() {
    const now = turns.current();
    if (now?.question.kind !== "card") throw new Error("I know this belongs to a word's card");
    turns.replace({ kind: "type", unit: now.question.unit, level: RECALL, from: "means", activity: "vocab-know-this" });
    return turns.current().question;
  }

  return {
    ask: turns.ask,
    answer,
    knowThis,
    skipSpeaking: turns.skipSpeaking,
    done: () => words.every((word) => word.planted),
    /** Each word and how far it is: null (its card to come), 0 recognise, 1 find it, 2 recall, "planted". */
    progress: () => words.map((word) => ({ unit: word.thing.unit, at: word.planted ? "planted" : word.level })),
  };
}

// Learning a set in the Vocabulary hub (strategy, "The first launch", Learning a set; Rafael, 17 Dec 2026): a batch of new words, each
// exercised several times, as on Memrise: its card, recognise it twice (from the word, from its sound), find it twice (choose the Italian
// word; build it from tiles, or say it where speaking is on), type it twice from its meaning or picture with at least 4 other questions
// between. Harder only when answered right. Then it's planted (vocab/memory.js, tier 1). A miss steps back one level, which needs one right
// answer; the right answers it had are kept. A second miss shows its card again; a third takes it out of the batch, to come first in the next.
//
// No screen and no storage here: the screen shows ask()'s question, gives the answer, and records the rows it gets back
// (progress.js record). Pure and seeded, so it runs in Node.

import { PLANT_TYPINGS } from "./memory.js";
import { answerRow, judgeAnswer, poolOf } from "./judge.js";
import { FIND, RECALL, RECOGNISE, makeQuestion, seeded } from "./questions.js";
import { sessionTurns } from "./turns.js";

export const BATCH_SIZES = [3, 5, 8, 10];
export const DEFAULT_BATCH = 5;
/** Right answers a word needs at each level before the next: recognise twice, find it twice, type it twice (PLANT_TYPINGS). */
export const NEED = [2, 2, PLANT_TYPINGS];
/** "A few questions later": other questions between two on the same word, where there are any, after a right answer and after a miss. */
export const REST = { right: 2, miss: 3 };
/** Other questions between a word's two typings, always: fillers stand between where the batch has none left. */
export const TYPE_GAP = 4;
/** A word's misses in a batch: at the second its card comes again; at the third it leaves the batch. */
export const CARD_AGAIN = 2;
export const LEAVES = 3;
/** Words on their way at once, so that other questions can stand between two on one word: a card comes while there are fewer than `least`. */
export const OPEN = { least: 3, most: 4 };

/**
 * The next batch of a set: its first words, in the set's order, that aren't planted yet ([] when all are), those that left the last batch
 * (`first`, their units) at its head. planted(unit): whether one is.
 */
export function nextBatch(things, planted, size = DEFAULT_BATCH, first = []) {
  const open = things.filter((one) => !planted(one.unit));
  const ahead = open.filter((one) => first.includes(one.unit));
  return [...ahead, ...open.filter((one) => !first.includes(one.unit))].slice(0, size);
}

/**
 * A batch being learned. pool: the things wrong choices come from (the set's, and others of the course); isWord(text): a real word
 * (gradeTyped); fillers: things already planted that may stand between two typings when the batch has nothing else left (the batch's own
 * planted words come first). id: the session's, on every row it gives, so a word is planted by two typings in this session (memory.js),
 * never by one typed in a session left earlier. Returns { ask(), answer(given), knowThis(), skipSpeaking(), done(), progress(), left() }.
 */
export function learnBatch(things, { pool = things, isWord = () => false, seed = "", sound = true, speaking = false, fillers = [], id = `learn ${seed}` } = {}) {
  // level null: its card to come. right: right answers per level (kept after a miss, so one right answer a level down takes it up again).
  // hold: the turn before which it isn't asked (its second typing). card: its card again (the second miss).
  const words = things.map((thing) => ({ thing, level: null, right: [0, 0, 0], misses: 0, card: false, planted: false, out: false, from: 0, hold: 0, n: 0 }));
  const all = poolOf(pool, things);
  const open = (word) => !word.planted && !word.out;
  let fillerTurn = 0;

  function choose(asked, last) {
    const going = words.filter((word) => word.level !== null && open(word));
    const free = going.filter((word) => word.hold <= asked);
    const fresh = words.find((word) => word.level === null && open(word));
    if (fresh && going.length < OPEN.least) return fresh;
    const ready = free.filter((word) => word.from <= asked && word !== last).sort((a, b) => a.from - b.from);
    if (ready.length) return ready[0];
    if (fresh && going.length < OPEN.most) return fresh;
    const waited = free.filter((word) => word !== last).sort((a, b) => a.from - b.from)[0] ?? fresh;
    if (waited) return waited;
    // Left: the word just asked, or a word between its two typings. A filler stands between, where there is one; else the word just asked
    // comes again before a typing comes too soon.
    const held = going.find((word) => word.hold > asked);
    if (held) {
      const planted = [...words.filter((word) => word.planted).map((word) => word.thing), ...fillers.filter((one) => !things.includes(one))];
      if (planted.length) return { filler: true, thing: planted[fillerTurn++ % planted.length], from: 0 };
    }
    return free[0] ?? held ?? null;
  }

  const questionOf = (word, says) => {
    const { thing } = word;
    if (word.filler) return { ...makeQuestion(thing, RECOGNISE, all, { n: fillerTurn, seed: `${seed}:filler`, sound, speaking: false }), filler: true };
    if (word.level === null || word.card) return { kind: "card", unit: thing.unit };
    const options = { n: word.n, seed, sound, speaking: says };
    if (word.level === RECOGNISE) {
      // Once from the word, once from its sound (where the phone has sound).
      const from = word.right[RECOGNISE] === 0 || !sound ? "word" : "sound";
      return makeQuestion(thing, RECOGNISE, all, { ...options, only: { froms: [from] } });
    }
    if (word.level === FIND) {
      // First: choose the Italian word. Then: build it, or say it (speaking on, every other word), or choose again (nothing to build).
      if (word.right[FIND] === 0) return makeQuestion(thing, FIND, all, { ...options, only: { kinds: ["pick-word"] } });
      const say = says && seeded(`${seed}:${thing.unit}:say`) % 2 === 0;
      return makeQuestion(thing, FIND, all, { ...options, only: { kinds: say ? ["say"] : ["build", "pick-word"] } });
    }
    // Typed from its meaning or picture: never from its sound while it's learned (that would be copying what's heard).
    return makeQuestion(thing, RECALL, all, { ...options, speaking: false, only: { kinds: ["type"], froms: ["means", "picture"] } });
  };
  const turns = sessionTurns({ choose, questionOf, speaking });

  /**
   * The learner's answer: a card's is nothing, a choice's the unit picked, a build's the parts in order, typed text as it is, a spoken one
   * { heard } (text), or { heard: null } when nothing was understood. "I don't know" is null for every question.
   * Returns { result, rows, planted, right, left }: result "seen" (a card), "right", "wrong", "almost" (a typing slip: the same question
   * again), "again" (speech not understood: one more try) or "unchecked" (not understood twice: nothing moves). rows: what to record.
   * left: the word left the batch (its third miss).
   */
  function answer(given) {
    const now = turns.current();
    if (!now) throw new Error("there is no question to answer");
    const { question, word } = now;
    const { thing } = word;
    const reply = (result, rows = [], { planted = false, left = false } = {}) => ({ result, rows: rows.map((row) => ({ ...row, session: id })), planted, left, right: thing.text });
    if (question.kind === "card") {
      if (word.level === null) word.level = RECOGNISE;
      word.card = false;
      turns.next(word, REST.right);
      return reply("seen", [answerRow({ ...question, level: null }, { outcome: "met", test: "self", activity: "vocab-card" })]);
    }
    const judged = judgeAnswer(question, thing, given, { tried: now.tried, pool: all, isWord });
    if (!judged.final) {
      turns.retry();
      return reply(judged.result, judged.fields ? [judged.fields] : []);
    }
    if (word.filler) {
      // A filler teaches and counts nothing; it only stands between two typings.
      turns.next(word);
      return reply(judged.result === "unchecked" ? "unchecked" : judged.result, judged.fields ? [judged.fields] : []);
    }
    word.n++;
    if (judged.result === "unchecked") {
      // Couldn't check: nothing moves, and the word is asked again later, another way.
      turns.next(word, REST.right);
      return reply("unchecked");
    }
    const rows = [judged.fields];
    // "I know this", typed wrong: its card was seen, and it's learned like the others, from the start.
    if (question.activity === "vocab-know-this") {
      if (judged.result === "right") {
        word.planted = true;
        turns.next(word);
        return reply("right", rows, { planted: true });
      }
      rows.unshift(answerRow({ unit: thing.unit }, { outcome: "met", test: "self", activity: "vocab-card" }));
      word.level = RECOGNISE;
      turns.next(word, REST.miss);
      return reply("wrong", rows);
    }
    const level = word.level;
    if (judged.result === "right") {
      word.right[level]++;
      if (level === RECALL && word.right[RECALL] >= NEED[RECALL]) {
        word.planted = true;
        turns.next(word);
        return reply("right", rows, { planted: true });
      }
      if (word.right[level] >= NEED[level]) {
        word.level = Math.min(RECALL, level + 1);
      }
      turns.next(word, REST.right);
      // Its first typing: the second comes after TYPE_GAP other questions, whatever else is left.
      if (word.level === RECALL && word.right[RECALL] > 0) word.hold = word.from = Math.max(word.from, word.from - REST.right + TYPE_GAP);
      return reply("right", rows);
    }
    word.misses++;
    if (word.misses >= LEAVES) {
      word.out = true;
      turns.next(word);
      return reply("wrong", rows, { left: true });
    }
    if (word.misses >= CARD_AGAIN) word.card = true;
    word.level = Math.max(RECOGNISE, level - 1);
    word.hold = 0;
    turns.next(word, REST.miss);
    return reply("wrong", rows);
  }

  /** "I know this" on a word's card: typed once from its English, it's planted as passed (tier 5). Returns the question that checks it. */
  function knowThis() {
    const now = turns.current();
    if (now?.question.kind !== "card" || now.word.level !== null) throw new Error("I know this belongs to a new word's card");
    turns.replace({ kind: "type", unit: now.question.unit, level: RECALL, from: "means", activity: "vocab-know-this" });
    return turns.current().question;
  }

  return {
    ask: turns.ask,
    answer,
    knowThis,
    skipSpeaking: turns.skipSpeaking,
    done: () => words.every((word) => !open(word)),
    /** Each word and how far it is: null (its card to come), 0 recognise, 1 find it, 2 type it, "planted", "out" (left the batch). */
    progress: () => words.map((word) => ({ unit: word.thing.unit, at: word.planted ? "planted" : word.out ? "out" : word.level, right: [...word.right] })),
    /** The units that left the batch: they come first in the next (nextBatch's `first`). */
    left: () => words.filter((word) => word.out).map((word) => word.thing.unit),
  };
}

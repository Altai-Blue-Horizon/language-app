// One answer to a Vocabulary hub question, judged (strategy, "The first launch", What counts), and the row it is recorded as. Shared by
// learning a set (learn.js), the reviews and Test me (reviews.js), so the hub judges every answer the same way. Pure: it runs in Node.

import { gradeTyped } from "./grade.js";
import { SOURCE } from "./memory.js";

const PICKS = new Set(["pick-picture", "pick-means", "pick-word"]);

/** The words a session draws on: its own and the pool, each once. */
export const poolOf = (pool, things) => [...new Map([...pool, ...things].map((one) => [one.unit, one])).values()];

/** The row an answer is recorded as (progress.js record's shape, without its moment): the word, the hub's mark, the question in full. */
export const answerRow = (question, fields) => ({
  concept: question.unit,
  source: SOURCE,
  ...(question.from ? { from: question.from } : {}),
  ...(Number.isInteger(question.level) ? { level: question.level } : {}),
  ...(question.filler ? { filler: true } : {}),
  ...fields,
});

/**
 * question: questions.js's (activity: its own name, where it has one); thing: the word asked; given: a choice's unit, a build's parts in order,
 * typed text, a spoken { heard } (null when nothing was understood); null is "I don't know". tried: whether this question had its second try.
 * pool: the words a wrong choice is named from; isWord: grade.js's.
 * Returns { result, fields, final }:
 *   final, "right" or "wrong": fields is the row to record;
 *   final, "unchecked": speech not understood twice; nothing to record;
 *   not final (the same question again): "almost" (a typing slip: fields is its row, which counts nothing) or "again" (speech not understood once).
 */
export function judgeAnswer(question, thing, given, { tried = false, pool = [], isWord = () => false } = {}) {
  const activity = question.activity ?? `vocab-${question.kind}`;
  const skill = question.kind === "say" ? "say" : question.kind === "type" || question.kind === "build" ? "write" : question.from === "sound" ? "hear" : "read";
  // A repair after a miss had its answer shown: it teaches, and proves nothing (memory.js gradeOf).
  const done = (result, fields) => ({ result, final: true, fields: answerRow(question, { outcome: result, skill, activity, ...(question.help ? { help: question.help } : {}), ...fields }) });
  if (PICKS.has(question.kind)) {
    const result = given === thing.unit ? "right" : "wrong";
    return done(result, { test: "pick", options: question.options.length, ...(result === "wrong" && given ? { said: pool.find((one) => one.unit === given)?.text } : {}) });
  }
  if (question.kind === "build") {
    const join = (parts) => parts.join(question.by === "word" ? " " : "");
    const built = Array.isArray(given) ? join(given) : "";
    // Tiles teach, but prove nothing (memory.js gradeOf).
    return done(built === join(question.parts) ? "right" : "wrong", { test: "build", help: "nudge", ...(built && built !== join(question.parts) ? { said: built } : {}) });
  }
  if (question.kind === "say") {
    // Not understood: one more try, then "couldn't check". Understood but different is a miss: a typing slip has no meaning for speech.
    if (given && !given.heard) return tried ? { result: "unchecked", final: true, fields: null } : { result: "again", final: false, fields: null };
    const heard = given?.heard ?? null;
    const result = heard && gradeTyped(heard, [thing.text, ...(thing.also ?? [])]) === "right" ? "right" : "wrong";
    return done(result, { test: "recall", ...(heard && result === "wrong" ? { said: heard } : {}) });
  }
  const result = given ? gradeTyped(given, [thing.text, ...(thing.also ?? [])], isWord) : "wrong";
  const fields = { test: "recall", ...(given && result !== "right" ? { said: given } : {}) };
  if (result === "almost") {
    if (!tried) return { result, final: false, fields: answerRow(question, { outcome: "wrong", slip: true, skill, activity, ...fields }) };
    return done("wrong", fields); // the second try is the answer
  }
  return done(result, fields);
}

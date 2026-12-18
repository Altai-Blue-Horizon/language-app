// One answer to a Vocabulary hub question, judged (strategy, "The first launch", What counts): shared by learning a set (learn.js), the
// reviews and Test me (reviews.js), so the hub judges an answer the same way everywhere. Pure: it runs in Node.

import { gradeTyped } from "./grade.js";
import { confusable } from "./questions.js";

const PICKS = new Set(["pick-picture", "pick-means", "pick-word"]);

/**
 * question: questions.js's (activity: its own name, where it has one); thing: the word asked; given: a choice's unit, a build's parts in order,
 * typed text, a spoken { heard } (null when nothing was understood); null is "I don't know". tried: whether this question had its second try.
 * pool: the things another meaning could be (là for lì); isWord: grade.js's.
 * Returns { result, fields, final }:
 *   final, result "right" or "wrong": fields is the row to record (outcome, test, skill, activity, …);
 *   final, result "unchecked": speech not understood twice; nothing to record;
 *   not final (the same question again): "almost" (a typing slip: fields is its row, which counts nothing), "form" or "other" (another form of
 *   the word, or another word that means the same: nothing recorded), "again" (speech not understood once).
 */
export function judgeAnswer(question, thing, given, { tried = false, pool = [], isWord = () => false } = {}) {
  const activity = question.activity ?? `vocab-${question.kind}`;
  const skill = question.kind === "say" ? "say" : question.kind === "type" || question.kind === "build" ? "write" : question.from === "sound" ? "hear" : "read";
  const done = (result, fields) => ({ result, final: true, fields: { outcome: result, skill, activity, ...fields } });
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
  const spoken = question.kind === "say";
  const text = spoken ? given?.heard ?? null : given;
  if (spoken && given && !text) return tried ? { result: "unchecked", final: true, fields: null } : { result: "again", final: false, fields: null };
  let result = text ? gradeTyped(text, [thing.text, ...(thing.also ?? [])], isWord) : "wrong";
  // Heard, a letter's difference is the recognizer's spelling, not the learner's.
  if (spoken && result === "almost") result = "right";
  const fields = { test: "recall", ...(text && result !== "right" ? { said: text } : {}) };
  // Typed from its English, another form of the word (bella for bello) or another word that means the same (là for lì) is no miss: once
  // more, for this word as it's written, and nothing is recorded.
  if (result === "wrong" && text && !tried && question.from !== "sound") {
    const is = (one, forms = []) => gradeTyped(text, [one.text, ...(one.also ?? []), ...forms]) === "right";
    const other = is({ text: thing.text }, thing.forms) ? "form" : pool.some((one) => one.unit !== thing.unit && is(one) && confusable(one, thing)) ? "other" : null;
    if (other) return { result: other, final: false, fields: null };
  }
  if (result === "almost") {
    if (!tried) return { result, final: false, fields: { outcome: "wrong", slip: true, skill, activity, ...fields } };
    result = "wrong"; // the second try is the answer
  }
  return done(result, fields);
}

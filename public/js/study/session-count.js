// What a session's counter says, and where a missed question comes back (Rafael, 14 Dec 2026). Pure, so the session and its test use
// the same rule.
//
//   questionCount(steps)            the session's questions: cards (a new item's introduction, an idea) are no questions and never count
//   questionNumber(steps, index)    the counter's number at step `index`: the questions up to and including it (a card shows the number
//                                   of the question before it, at least 1)
//   withRetry(steps, index, retry)  a missed question comes back "once more" and takes the place of a later question, so a session stays
//                                   at the size the learner chose: the last later question that is plain review (not new, not itself a
//                                   retry, not a new item's first showing) goes, and the retry goes to the end. With no such question
//                                   left, the retry is added and the session is one question longer (the counter says so).
/** A question, as against a card (a new item's introduction, an idea): only questions are answered and counted. */
export const isQuestion = (step) => step.kind !== "meet" && step.kind !== "intro";

export const questionCount = (steps) => steps.filter(isQuestion).length;

export const questionNumber = (steps, index) => Math.max(1, steps.slice(0, index + 1).filter(isQuestion).length);

const replaceable = (step) => isQuestion(step) && !step.again && !step.isNew && !step.first && !step.news?.length && !step.slipped;

export function withRetry(steps, index, retry) {
  const next = [...steps];
  for (let i = next.length - 1; i > index; i--) {
    if (!replaceable(next[i])) continue;
    next.splice(i, 1);
    break;
  }
  next.push(retry);
  return next;
}

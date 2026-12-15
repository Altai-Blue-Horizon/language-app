// How long a session is, and how many new items a Learn session brings (strategy "Session size" and "Lessons and sessions"; Rafael,
// 13 Dec 2026). The learner chooses the length; the app chooses the new items, from how the learner is doing. Pure: the signals are handed
// in, so the app, the tests and simulated learners use the same rule.
//
//   SIZES        standard 15, medium 25, big 40 questions (Learn and Practice alike); standard is the default
//   questionsOf(size) → a size's questions (standard's for anything else); minutesFor(questions) → about how many minutes (SECONDS_A_QUESTION)
//   newItemsFor(questions, { right, answers, due }) → how many new items a Learn session of that length brings:
//     answers, right   the learner's recent graded answers (the last RECENT) and how many of them were right (any grade but "again")
//     due              how many earlier items are due now
//   The rule:
//     at most one new item for every QUESTIONS_PER_NEW questions (3, 6 or 10), so each gets its four meetings (Rafael, 14 Dec 2026)
//     a newcomer (fewer than ENOUGH answers) starts in the middle: one for every NEWCOMER_EVERY questions (3, 5 or 8)
//     by the share right: STEPS gives the share of the most (all at 90% right, three quarters at 80%, half at 70%, a quarter at 60%,
//       none below: a bad day is review)
//     by what's due: all of that while at most half a session's length is due, down to one once two sessions' worth is, in between in
//       proportion: what's due slows a learner who answers well, never stops them (a learner who only takes lessons still moves on)
//     rounded to whole items

export const SIZES = {
  standard: { questions: 15, label: "Standard" },
  medium: { questions: 25, label: "Medium" },
  big: { questions: 40, label: "Big" },
};
/** Seconds a question takes, as estimated until answer times are measured (strategy: phase 1, milestone 6); every minute the app shows comes from it. */
export const SECONDS_A_QUESTION = 14;
/** About how many minutes so many questions take (at least 1). */
export const minutesFor = (questions) => Math.max(1, Math.round((questions * SECONDS_A_QUESTION) / 60));
export const DEFAULT_SIZE = "standard";
export const QUESTIONS_PER_NEW = 4;
export const NEWCOMER_EVERY = 5;
/** The recent answers the share right is read from, and how many make a learner more than a newcomer. */
export const RECENT = 60;
export const ENOUGH = 15;
/** [share right at least, share of the most new items]: the first that holds. */
export const STEPS = [
  [0.9, 1],
  [0.8, 0.75],
  [0.7, 0.5],
  [0.6, 0.25],
];

export const questionsOf = (size) => (SIZES[size] ?? SIZES[DEFAULT_SIZE]).questions;

/** How many new items a Learn session of this length brings; see the top of this file. */
export function newItemsFor(questions, { right = 0, answers = 0, due = 0 } = {}) {
  const most = Math.floor(questions / QUESTIONS_PER_NEW);
  if (answers < ENOUGH) return Math.min(most, Math.round(questions / NEWCOMER_EVERY));
  const share = right / answers;
  const byAnswers = (STEPS.find(([least]) => share >= least)?.[1] ?? 0) * most;
  const light = questions / 2;
  const heavy = questions * 2;
  const byDue = due <= light ? 1 : due >= heavy ? 0 : (heavy - due) / (heavy - light);
  if (!byAnswers) return 0;
  return Math.max(1, Math.min(most, Math.round(byAnswers * byDue)));
}

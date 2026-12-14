// The rules of a unit's stops other than its lessons (study/stop-page.js draws them): pure, so the tests check them in Node.
//   TEST_QUESTIONS, TEST_PASS, testPassMark(n)   the unit test: 15 items, 85% to pass (Rafael, 13 Dec 2026, as test-out): 13 of 15
//   SPEED_SECONDS, SPEED_LEAST                    the speed round: 60 seconds, and at least 4 well-known items to be a round at all
//   partsSaid(task, text, lang)                   a speaking task's parts found in what was said or written: [true | false] per part

import { typedMatches } from "./typed.js";

/** The unit test: how many questions, and the share right that passes it (Rafael, 13 Dec 2026: 15 at 85%, as test-out). */
export const TEST_QUESTIONS = 15;
export const TEST_PASS = 0.85;
/** The speed round: how long, and how many known items it needs to be a round at all. */
export const SPEED_SECONDS = 60;
export const SPEED_LEAST = 4;

/** How many of n answers pass the unit test. */
export const testPassMark = (n) => Math.ceil(n * TEST_PASS);

/** Which of a task's parts a text contains (each part: any of its accepted ways, in the text as typed or heard, accents and case aside). */
export function partsSaid(task, text, lang) {
  const said = ` ${text} `;
  return task.parts.map((part) => part.accept.some((way) => {
    const words = way.split(/\s+/).length;
    const tokens = said.trim().split(/\s+/);
    for (let i = 0; i + words <= tokens.length; i++) if (typedMatches(tokens.slice(i, i + words).join(" "), way, lang)) return true;
    return false;
  }));
}


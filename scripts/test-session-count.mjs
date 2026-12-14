// A session's counter and its missed questions (study/session-count.js; Rafael, 14 Dec 2026): the counter counts questions, never cards;
// a missed question comes back in the place of a later plain question, so the session stays at its size; with none to replace, it grows
// by one and the counter says so.
//   node scripts/test-session-count.mjs   (exit 0 = pass)
//   PLANT=cards  counts cards as questions (must fail)
//   PLANT=grow   adds a retry without replacing (must fail)
import { isQuestion, questionCount, questionNumber, withRetry } from "../public/js/study/session-count.js";

const plant = process.env.PLANT;
const count = plant === "cards" ? (steps) => steps.length : questionCount;
const retryInto = plant === "grow" ? (steps, _i, retry) => [...steps, retry] : withRetry;

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const q = (id, more = {}) => ({ kind: "word", id, ...more });
const card = (id) => ({ kind: "intro", id });
// A standard session: 15 questions, with 3 introduction cards and an idea card among them.
const session = [card("a"), q(1, { isNew: true }), card("b"), q(2, { isNew: true }), q(3), card("c"), q(4, { news: ["c"] }), { kind: "meet", id: "idea" }];
for (let i = 5; i <= 15; i++) session.push(q(i));

check("15 questions with 4 cards counts 15", count(session) === 15, String(count(session)));
check("the counter on the first card says 1", questionNumber(session, 0) === 1, String(questionNumber(session, 0)));
check("the counter on the 2nd question says 2", questionNumber(session, 3) === 2, String(questionNumber(session, 3)));
check("the counter on the last question says 15", questionNumber(session, session.length - 1) === 15);

// Question 3 missed: it comes back once more, the session still 15 questions, the retry at the end, the last plain question gone.
const at = session.findIndex((step) => step.id === 3);
const after = retryInto(session, at, { ...session[at], again: true, tries: 1 });
check("a miss keeps the session at 15 questions", count(after) === 15, String(count(after)));
check("…the retry comes at the end", after.at(-1).again === true && after.at(-1).id === 3);
check("…the last plain question made room", !after.some((step) => step.id === 15) && after.some((step) => step.id === 14));
check("…nothing before or at the missed question moved", after.slice(0, at + 1).every((step, i) => step === session[i]));

// New items' first showings and earlier retries are never pushed out: with only those left after the miss, the session grows by one.
const tight = [q(1), q(2, { isNew: true }), q(3, { news: ["x"] }), q(4, { again: true })];
const grown = retryInto(tight, 0, { ...tight[0], again: true, tries: 1 });
check("with nothing plain to replace, the session grows by one", count(grown) === 5 && grown.slice(1, 4).every((step, i) => step === tight[i + 1]), JSON.stringify(grown.map((step) => step.id)));

check("cards are no questions", !isQuestion(card("x")) && !isQuestion({ kind: "meet" }) && isQuestion(q(1)));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

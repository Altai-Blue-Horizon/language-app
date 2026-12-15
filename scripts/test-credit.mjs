// Four memories, and each counts only the exercises that really test it (strategy, Practice and timing, Rafael 14 Dec 2026):
// reading counts choices, building the English and what a word means; hearing counts what tests understanding the spoken language;
// writing only typing from memory; saying only speaking from memory. A right answer that counts is "good", a wrong one "again";
// tiles and choices for producing the language (help) count nothing, right or wrong; a hint counts nothing; the answer shown counts
// as not known. Rows recorded before 14 Dec 2026 with say for typing read as writing. The tier is the lowest memory trained.
//   node scripts/test-credit.mjs   (exit 0 = pass)
//   PLANT=hard   help answers counted as "hard", as before (must fail)
//   PLANT=say    old typing rows left as saying (must fail)
import { HELP, TESTS, gradeOf as realGrade, normalize as realNormalize, tierOfState } from "../public/js/study/progress.js";
import { SKILLS } from "../public/js/study/scheduler.js";


const plant = process.env.PLANT;
const normalize = (row) => (plant === "say" ? row : realNormalize(row));
const gradeOf = (row) => (plant === "hard" && HELP.has(row.activity) ? (row.outcome === "wrong" ? "again" : "hard") : realGrade(row));

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const row = (activity, outcome = "right", extra = {}) => ({ v: 2, concept: "w:casa", at: 1, outcome, activity, help: "none", ...TESTS[activity], ...extra });

check("four memories: reading, hearing, writing, saying", JSON.stringify(SKILLS) === JSON.stringify(["read", "hear", "write", "say"]), JSON.stringify(SKILLS));

// Which memory each exercise trains.
const memory = { see: "read", meaning: "read", fill: "read", choose: "read", match: "read", translate: "read", "listen-meaning": "hear", "listen-order": "hear", "hear-gap": "hear", "listen-type": "hear", "type-heard": "hear", type: "write", "type-word": "write", "type-gap": "write", say: "say", "say-word": "say" };
const wrongMemory = Object.entries(memory).filter(([activity, skill]) => normalize(row(activity)).skill !== skill);
check("each exercise trains its memory", !wrongMemory.length, JSON.stringify(wrongMemory));

// What counts: a right answer is good, a wrong one again.
const counts = Object.keys(memory);
const notGood = counts.filter((activity) => gradeOf(row(activity)) !== "good");
const notAgain = counts.filter((activity) => gradeOf(row(activity, "wrong")) !== "again");
check("a right answer that counts is a full review (good), choices included", !notGood.length, notGood.join(", "));
check("a wrong answer that counts is again", !notAgain.length, notAgain.join(", "));

// Help for producing the language counts nothing, right or wrong.
const help = ["word", "arrange", "arrange-english", "place"];
const helpGraded = help.flatMap((activity) => ["right", "wrong"].map((outcome) => [activity, outcome, gradeOf(row(activity, outcome))])).filter(([, , grade]) => grade !== null);
check("tiles and choices for producing count nothing, right or wrong", !helpGraded.length, JSON.stringify(helpGraded));

// Hints and the answer shown.
check("a hint counts nothing", gradeOf(row("type", "right", { help: "nudge" })) === null);
check("the answer shown counts as not known", gradeOf(row("type", "right", { help: "answer" })) === "again");
check("pronunciation is no memory", gradeOf(row("repeat")) === null && gradeOf(row("repeat-word")) === null);
check("an introduction card is no review", gradeOf(row("intro", "met")) === null);

// Rows from before: typing recorded as saying is writing; speaking stays saying.
const oldTyped = normalize({ v: 2, concept: "w:casa", at: 1, outcome: "right", activity: "type", test: "recall", skill: "say", help: "none" });
const oldSaid = normalize({ v: 2, concept: "w:casa", at: 1, outcome: "right", activity: "say", test: "recall", skill: "say", help: "none" });
check("a typing row recorded as saying before 14 Dec reads as writing", oldTyped.skill === "write", oldTyped.skill);
check("a speaking row stays saying", oldSaid.skill === "say", oldSaid.skill);
const oldest = normalize({ concept: "w:casa", at: 1, outcome: "right", skill: "writing" });
check("a row from before 27 Oct with writing reads as writing", oldest.skill === "write", oldest.skill);

// The tier: the lowest memory you train; a memory you don't train never holds it back.
const strong = { tier: 6 };
const four = { read: strong, hear: strong, write: { tier: 2 }, say: strong };
check("the tier is the lowest memory trained", tierOfState(four, ["read", "hear", "write", "say"]) === 2, String(tierOfState(four, SKILLS)));
const noSay = { read: strong, hear: strong, write: strong, say: null };
check("an untested memory you train holds the tier at Bronze", tierOfState(noSay, ["read", "hear", "write", "say"]) === 1);
check("with speaking off, it no longer holds the tier", tierOfState(noSay, ["read", "hear", "write"]) === 6);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

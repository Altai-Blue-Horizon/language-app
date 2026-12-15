// Session size and a Learn session's new items (public/js/study/session-size.js; strategy "Session size", "Lessons and sessions"): the three
// sizes; a newcomer starts in the middle; never more than one new item for every four questions (Rafael, 14 Dec 2026: a new thing's four
// meetings); more when answers are right, fewer as they
// go wrong, none on a bad day; what's due slows a learner who answers well but never stops them; and over simulated weeks, a strong learner
// moves faster than a struggling one, and a learner back after time away catches up before speeding up again.
//   node scripts/test-session-size.mjs   (exit 0 = pass)   PLANT=most|newcomer|bad|due runs it on a planted mistake (each must fail).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public/js/study/session-size.js");
const PLANTS = {
  most: ["const most = Math.floor(questions / QUESTIONS_PER_NEW);", "const most = Math.floor(questions / 2);"],
  newcomer: ["if (answers < ENOUGH) return Math.min(most, Math.round(questions / NEWCOMER_EVERY));", "if (answers < ENOUGH) return most;"],
  bad: ["  if (!byAnswers) return 0;\n", ""],
  due: ["return Math.max(1, Math.min(most, Math.round(byAnswers * byDue)));", "return Math.max(0, Math.min(most, Math.round(byAnswers * byDue)));"],
};
async function load() {
  const plant = PLANTS[process.env.PLANT ?? ""];
  if (!plant) return import(pathToFileURL(FILE).href);
  const text = readFileSync(FILE, "utf8");
  if (!text.includes(plant[0])) throw new Error(`the plant ${process.env.PLANT} no longer matches session-size.js`);
  const copy = join(dirname(FILE), `.planted-${process.pid}.js`);
  writeFileSync(copy, text.replace(plant[0], plant[1]));
  try {
    return await import(pathToFileURL(copy).href);
  } finally {
    rmSync(copy, { force: true });
  }
}
const { SIZES, DEFAULT_SIZE, questionsOf, minutesFor, newItemsFor } = await load();

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const at = (q, share, due = 0) => newItemsFor(q, { right: Math.round(share * 60), answers: 60, due });

check("three sizes: standard 15, medium 25, big 40 questions; standard is the default", JSON.stringify(Object.values(SIZES).map((s) => s.questions)) === "[15,25,40]" && DEFAULT_SIZE === "standard" && questionsOf("huge") === 15);
check("about 4, 6 and 9 minutes", JSON.stringify([15, 25, 40].map(minutesFor)) === "[4,6,9]", JSON.stringify([15, 25, 40].map(minutesFor)));
check("a newcomer starts in the middle: 3, 5 and 8 new items", JSON.stringify([15, 25, 40].map((q) => newItemsFor(q, { answers: 3, right: 3 }))) === "[3,5,8]", JSON.stringify([15, 25, 40].map((q) => newItemsFor(q, { answers: 3, right: 3 }))));
check("never more than one for every four questions: at most 3, 6 and 10, even all right", JSON.stringify([15, 25, 40].map((q) => at(q, 1))) === "[3,6,10]", JSON.stringify([15, 25, 40].map((q) => at(q, 1))));
const byShare = [1, 0.85, 0.75, 0.65, 0.5].map((share) => at(40, share));
check("more when answers are right, fewer as they go wrong (40 questions: 100%, 85%, 75%, 65%, 50% right)", JSON.stringify(byShare) === "[10,8,5,3,0]", JSON.stringify(byShare));
check("a bad day brings nothing new: the session is review", at(15, 0.4) === 0 && at(40, 0.55) === 0 && at(40, 0.55, 200) === 0);
const byDue = [0, 7, 15, 22, 30, 300].map((due) => at(15, 1, due));
check("what's due slows a learner who answers well (15 questions, 0 to 300 due), never stops them", JSON.stringify(byDue) === "[3,3,2,1,1,1]", JSON.stringify(byDue));

// Simulated weeks, the rule alone: a learner of a given skill, one session a day; what's due grows with what's been learned and shrinks with
// practice (each review answered keeps an item away for a while), and the share right is the learner's own.
function weeks(skill, days, { away = null } = {}) {
  let learned = 0;
  let due = 0;
  let answers = 0;
  let right = 0;
  const brought = [];
  for (let day = 0; day < days; day++) {
    if (away && day >= away[0] && day < away[1]) {
      due += Math.round(learned * 0.08);
      continue;
    }
    const q = 15;
    const fresh = newItemsFor(q, { right, answers, due });
    brought.push(fresh);
    learned += fresh;
    const reviews = q - fresh * 3;
    due = Math.max(0, due + Math.round(learned * 0.04) - Math.max(0, reviews));
    answers = Math.min(60, answers + q);
    right = Math.round(answers * skill);
  }
  return { learned, due, brought };
}
const strong = weeks(0.95, 28);
const weak = weeks(0.72, 28);
check("over four weeks a strong learner (95% right) learns more than a struggling one (72%)", strong.learned > weak.learned * 1.3, `${strong.learned} against ${weak.learned}`);
check("…and neither one's pile of due items runs away", strong.due <= 30 && weak.due <= 30, `${strong.due} / ${weak.due}`);
const back = weeks(0.95, 42, { away: [14, 28] });
const firstBack = back.brought[14];
check("back after two weeks away: fewer new items while catching up, then speeding up again", firstBack < back.brought[13] && back.brought.at(-1) > firstBack, JSON.stringify(back.brought.slice(10, 22)));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

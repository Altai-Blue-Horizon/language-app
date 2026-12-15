// Sessions planned by the learning rules (plan.js planByRules, ladder.js; strategy, Practice and timing, Rafael 14 Dec 2026), on the Italian
// course: a lesson's new things each get their meetings in order (card, choice of 4, tiles from English, the gap), a card before its first
// question, and every sentence reads (its words Silver in reading, or met in the session); no memory twice; due memories the lowest recall
// first and none answered today; the exercise follows the memory's tier, whole sentences only when every word is Gold; earlier units at most
// a third of a lesson; Practice's room only for memories that can climb today.
//   node scripts/test-rules-plan.mjs   (exit 0 = pass)
//   Proven on planted mistakes in plan.js itself (14 Dec 2026): without the once-a-day rule, without the cap on earlier units, and with the
//   due list unsorted, it fails.
import { readFileSync } from "node:fs";
import { clearProgress, climbsIfRight, record, unitState } from "../public/js/study/progress.js";
import { planByRules } from "../public/js/study/plan.js";
import { setStudySetting } from "../public/js/study/settings.js";
import { lemmasOf } from "../public/js/study/new-words.js";
import { savePack } from "../public/js/study/packs.js";
import { setLearning } from "../public/js/study/learning.js";
import { pathLessons } from "../public/js/study/path.js";
import { clearFinished, finishedLesson } from "../public/js/study/done.js";
import { isQuestion } from "../public/js/study/lesson.js";
import { dayKey } from "../public/js/know/streak.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const DAY = 86_400_000;
const pack = JSON.parse(readFileSync(new URL("../packs/it-a1.json", import.meta.url), "utf8"));
const saved = await savePack(pack);
if (!saved.ok) throw new Error(`it-a1: ${JSON.stringify(saved.errors?.slice(0, 2))}`);
setLearning("it");
setStudySetting("session.size", 15);
const lessons = pathLessons();

// What a step asks: the memory (its skill) and the unit (a word step's own, else the word it's about, else the sentence).
const memoryOf = (step) => step.skill;
const unitOf = (step) => step.about ?? step.unit ?? null;
const label = (step) => `${step.kind}${step.mode ? `:${step.mode}` : ""}`;
// Every memory of a unit answered right on days d, d+2 and d+13 (about Sapphire), as the app records each.
const ACT = { read: "meaning", hear: "listen-type", write: "type-word", say: "say-word" };
const know = (units, start) => {
  for (const at of [start, start + 2 * DAY, start + 13 * DAY]) record(units.flatMap((unit) => Object.entries(ACT).map(([skill, activity]) => ({ concept: unit, at, outcome: "right", test: "recall", skill, activity }))));
};

// 1. A newcomer's first lesson.
await clearProgress();
clearFinished();
{
  const t0 = Date.UTC(2026, 2, 2, 13);
  const plan = planByRules("lesson", undefined, t0);
  const steps = plan.steps;
  const questions = steps.filter(isQuestion);
  check("the first lesson: a session of at most its size", questions.length > 0 && questions.length <= 15, String(questions.length));
  const intros = steps.filter((step) => step.kind === "intro");
  check("it introduces new things", intros.length >= 2, String(intros.length));
  const orderOk = intros.every((intro) => {
    // Its meetings, as many as it can have (a phrase of one word has no tiles to put in order): in this order.
    const kinds = steps.filter((step) => step.about === intro.unit && step.meaning === "new").map(label);
    const order = ["intro", "see", "arrange:english", "type-gap|type-word"];
    const at = kinds.map((kind) => order.findIndex((one) => one.split("|").includes(kind)));
    return kinds[0] === "intro" && kinds[1] === "see" && at.every((i, n) => i >= 0 && (n === 0 || i > at[n - 1])) && kinds.length >= 3;
  });
  check("each new thing: its card, a choice of 4, tiles from English, then its gap", orderOk, intros.map((intro) => steps.filter((step) => step.about === intro.unit).map(label).join(" ")).join(" | "));
  const met = new Set();
  const unreadable = [];
  for (const step of steps) {
    if (step.kind === "intro") met.add(step.unit);
    if (step.item) for (const lemma of lemmasOf(step.item)) if (!met.has(`w:${lemma}`)) unreadable.push(`${label(step)} "${step.item.id}": ${lemma}`);
  }
  check("no sentence holds a word not yet met", !unreadable.length, unreadable.slice(0, 3).join("; "));
}

// 2. A learner who knows the first unit, a month later: what's due, by urgency, once each, in Practice.
await clearProgress();
clearFinished();
const t1 = Date.UTC(2026, 2, 2, 13);
const first = lessons.filter((lesson) => lesson.unit?.id === lessons[0].unit?.id && !lesson.full);
const units = [...new Set(first.flatMap((lesson) => lesson.things.filter((thing) => !thing.formOnly).map((thing) => thing.unit)))];
// Learned on different days, so their recall later differs.
units.forEach((unit, i) => know([unit], t1 + (i % 9) * DAY));
for (const lesson of first) finishedLesson(lesson.id, t1);
{
  // Three months on, late in the day: the two groups due, the earlier one closer to forgotten.
  const at = t1 + 90 * DAY + 10 * 3_600_000;
  const plan = planByRules("practice", undefined, at);
  const steps = plan.steps.filter(isQuestion);
  check("Practice asks what's due", steps.length > 0, plan.empty ?? "");
  const keys = steps.map((step) => `${unitOf(step)}|${memoryOf(step)}`);
  check("no memory twice in a session", new Set(keys).size === keys.length, keys.join(" "));
  const recalls = steps.filter((step) => step.why === "due").map((step) => unitState(unitOf(step), { now: at }).strengths[memoryOf(step)]?.recall ?? 0);
  check("the most urgent first: due questions in order of recall, the lowest first", recalls.length > 1 && recalls.every((r, i) => i === 0 || r >= recalls[i - 1] - 1e-9), JSON.stringify(recalls.map((r) => r.toFixed(3))));
  const notDue = steps.filter((step) => step.why === "room" && !climbsIfRight(unitOf(step), memoryOf(step), { now: at }));
  check("Practice's room only for memories that can climb a tier today", !notDue.length, notDue.map((step) => `${step.unit} ${memoryOf(step)}`).join(" "));
  // The ladder: a memory at Sapphire is asked its top step where it can be (a whole sentence only if every word is Gold).
  const top = steps.filter((step) => step.about).every((step) => {
    const unit = step.about;
    const tier = unitState(unit, { now: at }).strengths[memoryOf(step)]?.tier ?? 0;
    if (["type", "say", "listen"].includes(step.kind) && (step.kind !== "listen" || step.mode === "type")) return lemmasOf(step.item).every((lemma) => (unitState(`w:${lemma}`, { now: at }).strengths[memoryOf(step)]?.tier ?? 0) >= 3);
    return tier >= 1;
  });
  check("whole sentences only with every word Gold or more in that memory", top);
}

// 3. A lesson of the second unit with the first unit due: earlier units at most a third of it.
{
  const at = t1 + 60 * DAY;
  const second = lessons.find((lesson) => lesson.unit?.id && lesson.unit.id !== lessons[0].unit?.id && !lesson.full);
  const plan = planByRules("lesson", second.id, at);
  const steps = plan.steps.filter(isQuestion);
  // Earlier: the first unit's, unless the second unit teaches it too (a new form of essere, of lei).
  const ownUnit = new Set(lessons.filter((lesson) => lesson.unit?.id === second.unit.id).flatMap((lesson) => lesson.things.map((thing) => thing.unit)));
  const earlier = steps.filter((step) => step.why === "due" && units.includes(step.about) && !ownUnit.has(step.about));
  check("a lesson reviews due words from earlier units", earlier.length > 0, steps.map(label).join(" "));
  check("at most a third of it", earlier.length <= Math.floor(15 / 3), `${earlier.length}: ${earlier.map((step) => `${step.about} ${step.skill}`).join(", ")}`);
  check("and still brings its new things", steps.some((step) => step.meaning === "new"), steps.map(label).join(" "));
}

// 4. Each memory once a day: the first unit's first lesson (all known) taken again and again the same day, its answers recorded, until
// what is due runs out and the room is filled from the unit.
{
  const at = t1 + 90 * DAY + 10 * 3_600_000;
  const seen = new Map();
  const twice = [];
  let asked = 0;
  for (let n = 0; n < 14; n++) {
    const steps = planByRules("lesson", first[0].id, at + n * 600_000).steps.filter((step) => isQuestion(step) && step.about && step.skill && step.meaning !== "new");
    asked += steps.length;
    for (const step of steps) {
      const key = `${step.about}|${step.skill}`;
      if (seen.has(key)) twice.push(`${key} (sessions ${seen.get(key) + 1} and ${n + 1})`);
      seen.set(key, n);
    }
    record(steps.map((step) => ({ concept: step.about, at: at + n * 600_000, outcome: "right", test: "recall", skill: step.skill, activity: step.kind === "listen" ? "listen-type" : step.kind })));
  }
  check("fourteen sessions the same day (past what is due): no memory asked twice", asked > 15 && !twice.length, `${asked} asked; ${twice.slice(0, 3).join(", ")}`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

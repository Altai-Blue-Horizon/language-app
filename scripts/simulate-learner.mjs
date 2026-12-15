// A simulated learner that really forgets (scripts/sim/learner.mjs), taking the app's own sessions day after day: the app's planner chooses
// every question, the learner answers from what it remembers, and each answer is recorded as session.js records it. It measures what the
// learner can really do (its hidden memories) beside what the app shows (tiers). A test tool: it changes nothing in the app.
//   node scripts/simulate-learner.mjs [days=84] [seed=1]   (prints a report; writes it as JSON to /tmp/simulate-learner.json)
// The routine: one lesson session and one Practice session a day at Standard size (15 questions). The learner can always speak.
// PLANNER=rules: the sessions planned by the learning rules (plan.js planByRules) instead of the app's current ones.
// Limits: the unit's stops (story, speaking task, test) are not played; a missed question's retry inside a session is not played.
import { readFileSync, writeFileSync } from "node:fs";
import { clearProgress, record, unitState, TESTS } from "../public/js/study/progress.js";
import { lessonSession, planByRules, planSession } from "../public/js/study/plan.js";
import { setStudySetting } from "../public/js/study/settings.js";
import { sentenceUnits } from "../public/js/study/content.js";
import { targetOf } from "../public/js/study/new-words.js";
import { savePack } from "../public/js/study/packs.js";
import { setLearning } from "../public/js/study/learning.js";
import { isQuestion } from "../public/js/study/lesson.js";
import { clearFinished, finishedLesson } from "../public/js/study/done.js";
import { makeLearner } from "./sim/learner.mjs";

const DAYS = Number(process.argv[2] ?? 84);
const SEED = Number(process.argv[3] ?? 1);
const DAY = 86_400_000;
const CHECKS = [7, 28, 56, 84].filter((d) => d <= DAYS);

const pack = JSON.parse(readFileSync(new URL("../packs/it-a1.json", import.meta.url), "utf8"));
const saved = await savePack(pack);
if (!saved.ok) throw new Error(`it-a1: ${JSON.stringify(saved.errors?.slice(0, 2))}`);
setLearning("it");
await clearProgress();
clearFinished();
setStudySetting("session.size", 15);
const learner = makeLearner({ seed: SEED });

// The step's activity, as session.js names it.
function activityOf(step) {
  if (step.kind === "listen") return step.mode === "meaning" ? "listen-meaning" : step.mode === "type" ? "listen-type" : "listen-order";
  if (step.kind === "arrange") return step.mode === "english" ? "arrange-english" : "arrange";
  if (step.kind === "type" && step.mode === "audio") return "type-heard";
  return step.kind;
}
// What the question asks of the learner's memory, and how: the learner's side, whatever the app records.
const ASKS = {
  see: ["read", "choice"], word: ["read", "choice"], choose: ["read", "choice"], fill: ["read", "choice"], meaning: ["read", "choice"], match: ["read", "choice"],
  card: ["read", "recall"], translate: ["read", "build"], arrange: ["read", "build"], place: ["read", "build"],
  "listen-meaning": ["listen", "choice"], "listen-order": ["listen", "build"], "hear-gap": ["listen", "recall"], "listen-type": ["listen", "recall"], "type-heard": ["listen", "recall"],
  "arrange-english": ["write", "build"], "type-gap": ["write", "recall"], "type-word": ["write", "recall"], type: ["write", "recall"],
  say: ["speak", "recall"], "say-word": ["speak", "recall"], "repeat-word": ["speak", "build"], repeat: ["speak", "build"], "read-aloud": ["speak", "build"],
};
const wordsOf = (item) => [...new Set(item.words.filter(([, w]) => w).map(([, w]) => w))];

// The learner answers one step: { right, words: { lemma: outcome } } for the units it touched, and learns from it.
function answerStep(step, at) {
  const a = activityOf(step);
  const [memory, how] = ASKS[a] ?? ["read", "choice"];
  const options = step.options?.length ?? 4;
  if (step.kind === "match") {
    const units = [...(step.words ?? []).map((w) => `w:${w}`), ...(step.phrases ?? []).map((id) => `c:${id}`)];
    const outcomes = Object.fromEntries(units.map((u) => [u, learner.answer(u, "read", at, { how: "choice", options: units.length })]));
    return { right: Object.values(outcomes).every(Boolean), outcomes };
  }
  if (!step.item) {
    const right = learner.answer(step.unit, memory, at, { how, options });
    return { right, outcomes: { [step.unit]: right } };
  }
  // A sentence: the words (and phrases) the learner needs for it.
  const units = [...wordsOf(step.item).map((w) => `w:${w}`), ...(step.item.chunks ?? []).map((id) => `c:${id}`)];
  const at1 = at;
  if (how === "recall") {
    // From memory, word by word (the app compares each word); a gap asks only its word.
    const gap = ["type-gap", "hear-gap"].includes(a) ? `w:${targetOf(step.item)}` : null;
    const asked = gap ? [gap] : units;
    const outcomes = Object.fromEntries(asked.map((u) => [u, learner.answer(u, memory, at1, { how: "recall" })]));
    return { right: Object.values(outcomes).every(Boolean), outcomes };
  }
  // Choosing or building the whole sentence: right when it understands (or rebuilds) every word, else a guess (choice) or the tiles' help.
  const known = units.reduce((p, u) => p * learner.recall(u, memory, at1), 1);
  const chance = how === "choice" ? known + (1 - known) / Math.max(2, options) : units.reduce((p, u) => p * learner.chance(u, memory, at1, { how: "build" }), 1);
  const right = learner.random() < chance;
  for (const u of units) learner.learn(u, memory, at1, right, { how });
  return { right, outcomes: Object.fromEntries(units.map((u) => [u, right])) };
}

// The rows session.js writes for an answered step (recordItem and the word steps), from the learner's outcomes.
function rowsOf(step, at, result) {
  const a = activityOf(step);
  const { test, skill } = TESTS[a] ?? { test: "pick", skill: "read" };
  const mark = (right) => (right ? "right" : "wrong");
  const row = (concept, outcome) => ({ concept, at, outcome, test, skill, activity: a, ...(step.item ? { item: step.item.id } : {}) });
  const overall = mark(result.right);
  if (step.kind === "match") return Object.entries(result.outcomes).map(([u, r]) => row(u, mark(r)));
  if (!step.item) return step.unit ? [row(step.unit, overall)] : [];
  const item = step.item;
  const pat = (o) => sentenceUnits(item).map((u) => row(u, o));
  const words = wordsOf(item);
  const gap = item.gap ? targetOf(item) : null;
  const one = (w, target) => row(`w:${w}`, w === target ? overall : "met");
  switch (a) {
    case "translate": { const news = new Set(step.news ?? []); return [...pat(overall), ...words.map((w) => row(`w:${w}`, result.right ? "right" : news.has(w) ? "wrong" : "met"))]; }
    case "choose": case "arrange": case "place": return [...pat(overall), ...words.map((w) => row(`w:${w}`, "met"))];
    case "listen-meaning": case "listen-order": return [...pat(overall), ...words.map((w) => row(`w:${w}`, result.right ? "right" : "met"))];
    case "arrange-english": return pat(overall);
    case "fill": case "type-gap": return [...pat(overall), ...words.map((w) => one(w, gap))];
    case "hear-gap": return [...pat("met"), ...words.map((w) => one(w, gap))];
    case "meaning": case "card": { const t = step.target ?? gap; return [...pat("met"), ...words.map((w) => one(w, t))]; }
    case "repeat": case "read-aloud": return [...pat("met"), ...words.map((w) => row(`w:${w}`, "met"))];
    default: return [...pat(overall), ...words.map((w) => row(`w:${w}`, mark(result.outcomes[`w:${w}`] ?? result.right)))];
  }
}

const TIER = ["none", "Bronze", "Silver", "Gold", "Platinum", "Sapphire", "Emerald", "Ruby", "Diamond"];
const report = { days: DAYS, seed: SEED, checks: [] };
const asked = { lesson: 0, practice: 0 };
const kinds = { lesson: {}, practice: {} }; // questions by exercise
const dup = {};
const spent = { tooEasy: 0, fitting: 0, tooHard: 0, total: 0 }; // the learner's chance of recall before each question's main memory
const lessonsSeen = new Set();
let at = Date.UTC(2026, 11, 15, 13); // 8 am in Bogotá
const start = at;

for (let day = 1; day <= DAYS; day++) {
  for (const mode of ["lesson", "practice"]) {
    const plan = process.env.PLANNER === "rules" ? planByRules(mode, undefined, at) : planSession(mode, undefined, at);
    if (!plan?.steps?.length) continue;
    if (plan.lesson) lessonsSeen.add(plan.lesson.id);
    if (process.env.TRACE && mode === "lesson" && day % 5 === 0) console.error(`day ${day} lesson ${plan.lesson?.id} new items ${JSON.stringify(lessonSession(at))} intros ${plan.steps.filter((s) => s.kind === "intro").length}`);
    plan.steps.forEach((step, i) => {
      const t = at + i * 20_000;
      if (step.kind === "intro") {
        learner.meet(step.unit, t);
        record([{ concept: step.unit, at: t, outcome: "met", test: "self", skill: "read", activity: "intro" }]);
        return;
      }
      if (step.kind === "meet") {
        record([{ concept: `p:${step.concept.pattern}`, at: t, outcome: "met", test: "self", skill: "read", activity: "meet" }]);
        return;
      }
      if (!isQuestion(step)) return;
      asked[mode]++;
      const kindName = activityOf(step);
      if (process.env.TRACE_MEM) { const k = `${day}|${step.unit ?? step.item?.id}|${ASKS[kindName]?.[0]}`; dup[k] = (dup[k] ?? 0) + 1; }
      kinds[mode][kindName] = (kinds[mode][kindName] ?? 0) + 1;
      const [memory] = ASKS[activityOf(step)] ?? ["read"];
      const main = step.unit ?? (step.item && (step.item.gap ? `w:${targetOf(step.item)}` : null));
      if (main && learner.met(main)) {
        const r = learner.recall(main, memory, t);
        spent.total++;
        if (r > 0.97) spent.tooEasy++;
        else if (r < 0.5) spent.tooHard++;
        else spent.fitting++;
      }
      const result = answerStep(step, t);
      record(rowsOf(step, t, result));
    });
    if (plan.lesson) finishedLesson(plan.lesson.id, at + plan.steps.length * 20_000);
    at += 30 * 60_000;
  }
  at = start + day * DAY;
  if (process.env.TRACE) console.error(`day ${day} done, ${(performance.now() / 1000).toFixed(0)} s`);
  if (CHECKS.includes(day)) {
    const met = learner.snapshot(at).filter((one) => one.unit.startsWith("w:") || one.unit.startsWith("c:"));
    const can = (memory) => met.filter((one) => one[memory] >= 0.8).length;
    const tiers = {};
    let shownHigh = 0;
    let honestHigh = 0;
    for (const one of met) {
      const tier = unitState(one.unit, { now: at }).tier;
      tiers[TIER[tier]] = (tiers[TIER[tier]] ?? 0) + 1;
      if (tier >= 4) {
        shownHigh++;
        // The app says it would last a week or more; does the learner still write it in a week?
        if (learner.recall(one.unit, "write", at + 7 * DAY) >= 0.9) honestHigh++;
      }
    }
    report.checks.push({ day, met: met.length, canRead: can("read"), canListen: can("listen"), canWrite: can("write"), canSpeak: can("speak"), tiers, platinumOrMore: shownHigh, ofThemWriteInAWeek: honestHigh });
    console.log(`day ${day}: met ${met.length}; can read ${can("read")}, listen ${can("listen")}, write ${can("write")}, speak ${can("speak")}; tiers ${JSON.stringify(tiers)}; Platinum or more ${shownHigh}, of them still written in a week ${honestHigh}`);
  }
}
if (process.env.TRACE) {
  const { pathLessons } = await import("../public/js/study/path.js");
  for (const lesson of pathLessons().filter((l) => lessonsSeen.has(l.id))) {
    const fresh = lesson.things.filter((t) => !t.formOnly && unitState(t.unit, { now: at }).isNew).map((t) => t.unit);
    if (fresh.length) console.error(`still new in ${lesson.id}: ${fresh.join(", ")}`);
  }
}
if (process.env.TRACE_MEM) {
  const sums = {};
  for (const one of learner.snapshot(at).filter((x) => x.unit.startsWith("w:"))) {
    const st = unitState(one.unit, { now: at });
    for (const m of ["read", "hear", "write", "say"]) {
      const t = st.strengths[m]?.tier ?? 0;
      sums[m] ??= {};
      sums[m][t] = (sums[m][t] ?? 0) + 1;
    }
  }
  console.error("tiers by memory: " + JSON.stringify(sums));
  const twice = {};
  for (const [k, n] of Object.entries(dup)) if (n > 1) { const m = k.split("|")[2]; twice[m] = (twice[m] ?? 0) + n - 1; }
  console.error("asked again the same day, by memory: " + JSON.stringify(twice));
}
report.asked = asked;
report.kinds = kinds;
for (const mode of ["lesson", "practice"]) console.log(`${mode} exercises: ${Object.entries(kinds[mode]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")}`);
report.lessons = lessonsSeen.size;
report.spent = spent;
console.log(`questions: lessons ${asked.lesson}, Practice ${asked.practice}; lessons taken ${lessonsSeen.size}`);
console.log(`questions on a word the learner (before answering) recalled: over 97% ${spent.tooEasy}, 50–97% ${spent.fitting}, under 50% ${spent.tooHard} (of ${spent.total})`);
writeFileSync("/tmp/simulate-learner.json", JSON.stringify(report, null, 2));
process.exit(0);

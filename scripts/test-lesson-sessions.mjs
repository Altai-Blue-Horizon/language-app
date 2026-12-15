// A lesson bigger than one session (strategy, Lessons and sessions; study/session-size.js, study/lesson.js), on our own Italian unit 1
// (packs/it-a1.json), in Node: a session is the learner's size (standard, 15 questions), and brings as many new things as the app decides
// (plan.js lessonSession: a newcomer's 3, then by how the learner is doing), never more than one for every three questions, in the order its
// sentences first use them; no question uses a new thing a later session brings; the lesson stays next until every new thing in it has been
// met, then the next lesson is. The same with the size set to big (40 questions).
//   node scripts/test-lesson-sessions.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { clearProgress, conceptState, recentEvidence, record } from "../public/js/study/progress.js";
import { lessonSession, planSession, studyOverview } from "../public/js/study/plan.js";
import { setStudySetting } from "../public/js/study/settings.js";
import { ENOUGH, QUESTIONS_PER_NEW, newItemsFor } from "../public/js/study/session-size.js";
import { lemmasOf } from "../public/js/study/new-words.js";
import { sentenceUnits } from "../public/js/study/content.js";
import { savePack } from "../public/js/study/packs.js";
import { setLearning } from "../public/js/study/learning.js";
import { pathLessons } from "../public/js/study/path.js";
import { isQuestion, nextThings, translateStep } from "../public/js/study/lesson.js";
import { clearFinished, finishedLesson } from "../public/js/study/done.js";
import { extraTiles } from "../public/js/study/word-tiles.js";

let failed = 0;
const banks = [];
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const pack = JSON.parse(readFileSync(new URL("../packs/it-a1.json", import.meta.url), "utf8"));
const saved = await savePack(pack);
if (!saved.ok) throw new Error(`it-a1: ${JSON.stringify(saved.errors?.slice(0, 2))}`);
setLearning("it");
await clearProgress();
clearFinished();

// One step's rows, as session.js records them (all right), and the step recorded.
function rowsOf(step, at) {
  if (step.kind === "meet") return [{ concept: `p:${step.concept.pattern}`, at, outcome: "met", test: "self", skill: "read", activity: "meet", item: step.item?.id }];
  if (step.kind === "intro") return [{ concept: step.unit, at, outcome: "met", test: "self", skill: "read", activity: "intro" }];
  if (["see", "word"].includes(step.kind)) return [{ concept: step.unit, at, outcome: "right", test: "pick", skill: "read", activity: step.kind }];
  if (["type-word", "say-word", "repeat-word"].includes(step.kind)) return [{ concept: step.unit, at, outcome: "right", test: "recall", skill: step.kind === "repeat-word" ? "sound" : "say", activity: step.kind }];
  if (step.kind === "match") return [...step.words.map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: "match" })), ...(step.phrases ?? []).map((id) => ({ concept: `c:${id}`, at, outcome: "right", test: "pick", skill: "read", activity: "match" }))];
  const { item } = step;
  return [
    ...sentenceUnits(item).map((concept) => ({ concept, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, item: item.id })),
    ...lemmasOf(item).map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, item: item.id })),
  ];
}
const play = (step, at) => record(rowsOf(step, at));

const lessons = pathLessons();
const first = lessons.find((lesson) => lesson.id === "it-a1/ciao");
check("our Italian path starts with Roma's first lesson, Ciao!", lessons[0]?.id === "it-a1/ciao", lessons.slice(0, 3).map((l) => l.id).join(", "));
const own = first.things.filter((thing) => !thing.formOnly);
check("lesson 1 has 8 to 12 new things, more than a Standard session brings", own.length >= 8 && own.length <= 12 && own.length > Math.floor(15 / QUESTIONS_PER_NEW), String(own.length));
// The sessions a learner who gets everything right takes through it: a newcomer's share first, then one new thing for every three questions.
const sessionsFor = (count) => {
  const out = [];
  let left = own.length;
  for (let first = true; left > 0; first = false) {
    const n = Math.min(left, first ? newItemsFor(count, { answers: 0 }) : Math.floor(count / QUESTIONS_PER_NEW));
    out.push(n);
    left -= n;
  }
  return JSON.stringify(out);
};

// A learner through lesson 1, every answer right, at a size; each session's plan, what it was to bring, and what it met.
async function through(size) {
  await clearProgress();
  clearFinished();
  setStudySetting("session.size", size);
  let at = new Date(2026, 11, 14, 9).getTime();
  const sessions = [];
  for (let n = 0; n < 10; n++) {
    const next = studyOverview(at).lesson;
    if (next?.id !== first.id) break;
    const sized = lessonSession(at);
    const plan = planSession("lesson", undefined, at);
    const before = new Set(own.filter((thing) => conceptState(thing.unit).isNew).map((thing) => thing.unit));
    // What this session may use of the lesson: what's met already, and the next ones in the order the sentences first use them.
    const order = nextThings(first, new Map(pack.items.map((item) => [`it-a1/${item.id}`, { item: { ...item, id: `it-a1/${item.id}` } }]))).filter((thing) => before.has(thing.unit));
    const bringing = new Set(order.slice(0, sized.newItems).map((thing) => thing.unit));
    const later = new Set(order.slice(sized.newItems).map((thing) => thing.unit));
    const uses = (step) => (step.item ? [...sentenceUnits(step.item), ...lemmasOf(step.item).map((w) => `w:${w}`)] : [step.unit, ...(step.words ?? []).map((w) => `w:${w}`), ...(step.phrases ?? []).map((p) => `c:${p}`)]).filter(Boolean);
    const tooEarly = plan.steps.flatMap(uses).filter((unit) => later.has(unit));
    plan.steps.forEach((step, i) => play(step, at + i * 30_000));
    at += plan.steps.length * 30_000;
    finishedLesson(plan.lesson.id, at);
    const met = [...before].filter((unit) => !conceptState(unit).isNew);
    phraseFills += plan.steps.filter((step) => step.kind === "fill" && !step.target).length;
    // A sentence's English built from tiles: the bank holds the answer and extraTiles more (study/word-tiles.js; Rafael, 14 Dec 2026).
    for (const step of plan.steps.filter((one) => one.kind === "translate")) banks.push([step.answer.length, step.tiles.length - step.answer.length - (step.also ? step.also.length - step.answer.length : 0)]);
    sessions.push({ count: sized.count, newItems: sized.newItems, met: met.length, questions: plan.steps.filter(isQuestion).length, intros: plan.steps.filter((step) => step.kind === "intro").length, tooEarly, metRight: met.length === bringing.size && met.every((unit) => bringing.has(unit)) });
    at += 3_600_000;
  }
  return { sessions, at };
}

let phraseFills = 0;
const standard = await through("standard");
const s = standard.sessions;
check("standard: every session is 15 questions long", s.every((one) => one.count === 15), JSON.stringify(s.map((one) => one.count)));
check("…the first brings a newcomer's 3 new things, as the rule says", s[0]?.newItems === newItemsFor(15, { answers: 0 }) && s[0]?.newItems === 3, JSON.stringify(s[0]));
check("…a learner who gets everything right gets more after it, up to one for every three questions (5)", s.slice(1, -1).every((one) => one.newItems === Math.floor(15 / QUESTIONS_PER_NEW)), JSON.stringify(s.map((one) => one.newItems)));
check("…each session meets exactly the new things it brings, the next ones in the order the sentences first use them", s.every((one) => one.metRight), JSON.stringify(s));
check("…no question uses a new thing a later session brings", s.every((one) => !one.tooEarly.length), JSON.stringify(s.map((one) => one.tooEarly)));
check(`…lesson 1's ${own.length} new things take ${sessionsFor(15)} sessions`, JSON.stringify(s.map((one) => one.met)) === sessionsFor(15), JSON.stringify(s.map((one) => one.met)));
check("…every new thing of lesson 1 has been met at the end", own.every((thing) => !conceptState(thing.unit).isNew));
check("…then the next lesson is the path's second", studyOverview(standard.at).lesson?.id === lessons[1]?.id, studyOverview(standard.at).lesson?.id);

const big = await through("big");
const b = big.sessions;
check("big: 40 questions, a newcomer's 8 new things first, then the rest of the lesson (at most 13)", b.every((one) => one.count === 40) && b[0]?.newItems === 8 && b.every((one) => one.newItems <= 13), JSON.stringify(b.map((one) => [one.count, one.newItems, one.met])));
// Since lessons follow the learning rules (15 Dec 2026), a session asks at most its size: once its new things, what's due and its unit's
// newest memories not asked today are in, it ends (each memory once a day). Whether it should be filled up to its size is Rafael's to decide.
check("each session asks at most its size's questions, in standard and big; each new thing it brings has its introduction card on top", [...s, ...b].every((one) => one.questions <= one.count && one.questions > 0 && one.intros === one.met), JSON.stringify([...s, ...b].map((one) => [one.count, one.questions, one.intros, one.met])));
check(`…lesson 1 in ${sessionsFor(40)} in big, each meeting what it brings`, JSON.stringify(b.map((one) => one.met)) === sessionsFor(40) && b.every((one) => one.metRight && !one.tooEarly.length), JSON.stringify(b));
setStudySetting("session.size", "standard");
// A sentence's English built from tiles (lesson.js translateStep, as a lesson asks it): every sentence of the pack.
const allItems = pack.items.map((item) => ({ ...item, id: `it-a1/${item.id}` }));
for (const item of allItems) {
  const step = translateStep(item, allItems, []);
  banks.push([step.answer.length, step.tiles.length - step.answer.length - (step.also ? step.also.length - step.answer.length : 0)]);
}
check("a translate bank holds 3 to 6 words beyond its answer, as extraTiles says", banks.length > 0 && banks.every(([n, more]) => more === extraTiles(n)), JSON.stringify(banks.slice(0, 12)));
check("no fill question sits on a word of a phrase (its choices would be any known words)", phraseFills === 0, String(phraseFills));

// A learner who gets lesson 1's first session all wrong: the next session brings nothing new, and goes over what the first brought.
await clearProgress();
clearFinished();
let when = new Date(2026, 11, 20, 9).getTime();
// Sessions answered all wrong until there are enough answers to tell (session-size.js ENOUGH; before that a learner is a newcomer).
for (let n = 0; n < 4 && recentEvidence(ENOUGH * 4).filter((row) => row.outcome !== "met").length < ENOUGH; n++) {
  const wrongPlan = planSession("lesson", undefined, when);
  wrongPlan.steps.forEach((step, i) => record(rowsOf(step, when + i * 30_000).map((row) => (row.outcome === "right" ? { ...row, outcome: "wrong" } : row))));
  when += wrongPlan.steps.length * 30_000 + 3_600_000;
}
const after = lessonSession(when);
const secondPlan = planSession("lesson", undefined, when);
const metBefore = new Set(own.filter((thing) => !conceptState(thing.unit).isNew).map((thing) => thing.unit));
check("a session answered all wrong: the next brings nothing new, and asks about what the first brought", after.newItems === 0 && secondPlan.steps.length > 0 && secondPlan.steps.every((step) => !step.isNew && step.meaning !== "new"), JSON.stringify({ newItems: after.newItems, steps: secondPlan.steps.length, met: metBefore.size }));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

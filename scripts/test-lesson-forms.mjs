// A new form of a known word (a lesson's formOnly thing: siamo and siete after sono) counts as met once a question has shown it
// (plan.js formMet), so a lesson moves on even when the app brings only one new thing a session (strategy, Lessons and sessions:
// "a learner who only takes lessons still moves on"). 14 Dec 2026: the check had never been written, so the form stayed new for ever
// and, with one new thing a session, held "Siamo colleghi" up for good (found by scripts/simulate-learner.mjs).
//   node scripts/test-lesson-forms.mjs   (exit 0 = pass)
//   PLANT=noitem  answers recorded without their sentence, as if no question had shown the form (must fail)
import { readFileSync } from "node:fs";
import { clearProgress, record } from "../public/js/study/progress.js";
import { formMet, lessonFinished, lessonSession, planSession } from "../public/js/study/plan.js";
import { setStudySetting } from "../public/js/study/settings.js";
import { lemmasOf } from "../public/js/study/new-words.js";
import { itemById, sentenceUnits } from "../public/js/study/content.js";
import { savePack } from "../public/js/study/packs.js";
import { setLearning } from "../public/js/study/learning.js";
import { pathLessons } from "../public/js/study/path.js";
import { clearFinished, finishedLesson } from "../public/js/study/done.js";

const plant = process.env.PLANT;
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
const lesson = lessons.find((one) => one.id === "it-a1/siamo-colleghi");
const form = lesson?.things.find((thing) => thing.formOnly && thing.lemma === "essere");
check("Siamo colleghi teaches new forms of essere", Boolean(form), lesson ? lesson.things.map((t) => t.unit).join(", ") : "no lesson");
if (!form) process.exit(1);
const sentence = [...itemById.values()].find((item) => item.words.some(([text]) => form.forms.includes(text.toLocaleLowerCase())));

// 1. The rule itself.
await clearProgress();
clearFinished();
const t0 = Date.UTC(2026, 0, 1, 13);
check("a form no question has shown isn't met", !formMet(form, t0));
record([{ concept: "w:essere", at: t0, outcome: "met", test: "self", skill: "read", activity: "intro" }]);
check("an introduction card doesn't meet a form", !formMet(form, t0 + 1));
record([{ concept: "w:essere", at: t0 + 1000, outcome: "met", test: "pick", skill: "read", activity: "choose", ...(plant === "noitem" ? {} : { item: sentence.id }) }]);
check("a question on a sentence with the form meets it", formMet(form, t0 + 2000));
check("but not before that answer", !formMet(form, t0 + 500));

// 2. The lesson moves on with one new thing a session. Everything before it is known; the learner is doing so-so (about 65% right
// lately), so the app brings one new thing a session; every answer in the lesson is right.
await clearProgress();
clearFinished();
const start = Date.UTC(2026, 1, 1, 13);
const before = lessons.slice(0, lessons.indexOf(lesson));
const rowsBefore = [];
for (const one of before) {
  for (const thing of one.things.filter((t) => !t.formOnly)) {
    for (const skill of ["read", "hear", "say"]) rowsBefore.push({ concept: thing.unit, at: start - 30 * DAY, outcome: "right", test: "recall", skill, activity: "type" });
  }
  finishedLesson(one.id, start - 30 * DAY);
}
record(rowsBefore);
const soSo = (at) => record(Array.from({ length: 60 }, (_, i) => ({ concept: "w:ciao", at: at - 60_000 + i * 500, outcome: i % 20 < 13 ? "right" : "wrong", test: "recall", skill: "read", activity: "type" })));
// One step's rows as session.js records them, all right (as in test-lesson-sessions.mjs).
const rowsOf = (step, at) => {
  if (step.kind === "intro") return [{ concept: step.unit, at, outcome: "met", test: "self", skill: "read", activity: "intro" }];
  if (step.kind === "meet") return [{ concept: `p:${step.concept.pattern}`, at, outcome: "met", test: "self", skill: "read", activity: "meet" }];
  if (["see", "word"].includes(step.kind)) return [{ concept: step.unit, at, outcome: "right", test: "pick", skill: "read", activity: step.kind }];
  if (step.kind === "match") return (step.words ?? []).map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: "match" }));
  if (!step.item) return [];
  const item = step.item;
  const with_ = plant === "noitem" ? {} : { item: item.id };
  return [
    ...sentenceUnits(item).map((concept) => ({ concept, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, ...with_ })),
    ...lemmasOf(item).map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, ...with_ })),
  ];
};
let sessions = 0;
let oneEach = true;
for (let day = 0; day < 20 && !lessonFinished(lesson, start + day * DAY); day++) {
  const at = start + day * DAY;
  soSo(at);
  if (lessonSession(at).newItems !== 1) oneEach = false;
  const plan = planSession("lesson", lesson.id, at);
  plan.steps.forEach((step, i) => record(rowsOf(step, at + i * 20_000)));
  sessions++;
}
const end = start + sessions * DAY;
check("the learner is set up to get one new thing a session", oneEach);
check("with one new thing a session, Siamo colleghi ends", lessonFinished(lesson, end), `still not done after ${sessions} sessions`);
check("in no more sessions than it has new things, and a few more", sessions <= lesson.things.filter((t) => !t.formOnly).length + 3, String(sessions));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

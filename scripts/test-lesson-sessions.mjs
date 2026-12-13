// A lesson bigger than one session (strategy, Learn lessons; study/lesson.js SESSION_NEW), on our own Italian unit 1 (packs/it-a1.json),
// in Node: each session of a lesson brings at most SESSION_NEW new things, in the order its sentences first use them; no question
// uses a new thing a later session brings; the lesson stays next until every new thing in it has been met, then the next lesson is.
//   node scripts/test-lesson-sessions.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { clearProgress, conceptState, record } from "../public/js/study/progress.js";
import { planSession, studyOverview } from "../public/js/study/plan.js";
import { lemmasOf } from "../public/js/study/new-words.js";
import { sentenceUnits } from "../public/js/study/content.js";
import { savePack } from "../public/js/study/packs.js";
import { setLearning } from "../public/js/study/learning.js";
import { pathLessons } from "../public/js/study/path.js";
import { SESSION_NEW, nextThings } from "../public/js/study/lesson.js";
import { clearFinished, finishedLesson } from "../public/js/study/done.js";

let failed = 0;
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

// One step, recorded as session.js records it (all right).
function play(step, at) {
  if (step.kind === "meet") return record([{ concept: `p:${step.concept.pattern}`, at, outcome: "met", test: "self", skill: "read", activity: "meet", item: step.item?.id }]);
  if (["see", "word"].includes(step.kind)) return record([{ concept: step.unit, at, outcome: "right", test: "pick", skill: "read", activity: step.kind }]);
  if (["type-word", "say-word", "repeat-word"].includes(step.kind)) return record([{ concept: step.unit, at, outcome: "right", test: "recall", skill: step.kind === "repeat-word" ? "sound" : "say", activity: step.kind }]);
  if (step.kind === "match") return record([...step.words.map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: "match" })), ...(step.phrases ?? []).map((id) => ({ concept: `c:${id}`, at, outcome: "right", test: "pick", skill: "read", activity: "match" }))]);
  const { item } = step;
  return record([
    ...sentenceUnits(item).map((concept) => ({ concept, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, item: item.id })),
    ...lemmasOf(item).map((word) => ({ concept: `w:${word}`, at, outcome: "right", test: "pick", skill: "read", activity: step.kind, item: item.id })),
  ]);
}

const lessons = pathLessons();
const first = lessons.find((lesson) => lesson.id === "it-a1/ciao");
check("our Italian path starts with Roma's first lesson, Ciao!", lessons[0]?.id === "it-a1/ciao", lessons.slice(0, 3).map((l) => l.id).join(", "));
const own = first.things.filter((thing) => !thing.formOnly);
check("lesson 1 has 16 new things, more than one session brings", own.length === 16 && own.length > SESSION_NEW, String(own.length));

let at = new Date(2026, 11, 14, 9).getTime();
const sessions = [];
for (let n = 0; n < 6; n++) {
  const next = studyOverview(at).lesson;
  if (next?.id !== first.id) break;
  const plan = planSession("lesson", undefined, at);
  const before = new Set(own.filter((thing) => conceptState(thing.unit).isNew).map((thing) => thing.unit));
  // What this session may use of the lesson: what's met already, and the next SESSION_NEW in the order the sentences first use them.
  const order = nextThings(first, new Map(pack.items.map((item) => [`it-a1/${item.id}`, { item: { ...item, id: `it-a1/${item.id}` } }]))).filter((thing) => before.has(thing.unit));
  const bringing = new Set(order.slice(0, SESSION_NEW).map((thing) => thing.unit));
  const later = new Set(order.slice(SESSION_NEW).map((thing) => thing.unit));
  const uses = (step) => (step.item ? [...sentenceUnits(step.item), ...lemmasOf(step.item).map((w) => `w:${w}`)] : [step.unit, ...(step.words ?? []).map((w) => `w:${w}`), ...(step.phrases ?? []).map((p) => `c:${p}`)]).filter(Boolean);
  const tooEarly = plan.steps.flatMap(uses).filter((unit) => later.has(unit));
  plan.steps.forEach((step, i) => play(step, at + i * 30_000));
  at += plan.steps.length * 30_000;
  finishedLesson(plan.lesson.id, at);
  const met = [...before].filter((unit) => !conceptState(unit).isNew);
  sessions.push({ met: met.length, tooEarly, expected: bringing.size, metRight: met.every((unit) => bringing.has(unit)) });
  at += 3_600_000;
}
check("each session brings at most SESSION_NEW new things", sessions.every((s) => s.met <= SESSION_NEW), JSON.stringify(sessions.map((s) => s.met)));
check("…the next ones in the order the sentences first use them", sessions.every((s) => s.metRight && s.met === s.expected), JSON.stringify(sessions));
check("no question uses a new thing a later session brings", sessions.every((s) => !s.tooEarly.length), JSON.stringify(sessions.map((s) => s.tooEarly)));
check("lesson 1 takes three sessions (7, 7 and 2 new things)", JSON.stringify(sessions.map((s) => s.met)) === "[7,7,2]", JSON.stringify(sessions.map((s) => s.met)));
check("every new thing of lesson 1 has been met at the end", own.every((thing) => !conceptState(thing.unit).isNew));
check("then the next lesson is Di dove sei?", studyOverview(at).lesson?.id === "it-a1/di-dove-sei", studyOverview(at).lesson?.id);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

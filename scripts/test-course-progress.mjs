// Where a learner is in a course (public/js/study/course-progress.js), on a made-up course (scripts/fixtures/synthetic-course.mjs): a
// newcomer at the start's first lesson and every other unit locked; each lesson done moves the next stop on; stops the app can't play yet
// (story, speaking, speed round, unit test) shown as coming and never offered as next; a unit done only when its whole path is, or tested
// out, and then the units it opens; a unit's tier by the 80% rule from its lessons' words and phrases; titles from the packs.
//   node scripts/test-course-progress.mjs   (exit 0 = pass)
//   PLANT=ready|next|tier|state runs it on a planted mistake in course-progress.js (each must fail).
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { syntheticCourse, PLACES } from "./fixtures/synthetic-course.mjs";
import { checkCourse } from "../public/js/study/course-plan.js";
import { stopKey } from "../public/js/study/course-network.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public/js/study/course-progress.js");
const PLANTS = {
  ready: ['export const READY_KINDS = new Set(["lesson"]);', 'export const READY_KINDS = new Set(["lesson", "story", "speaking", "speed", "test"]);'],
  next: ["const next = current?.stops.find((stop) => !stop.done && stop.ready) ?? null;", "const next = current?.stops.find((stop) => !stop.done) ?? null;"],
  tier: ["tier: courseUnitTier(items.map((item) => itemTier(item))),", "tier: Math.max(0, ...items.map((item) => itemTier(item))),"],
  state: ["const states = unitStates(plan, { stopDone: done, testedOut });", "const states = unitStates(plan, { stopDone: done });"],
};
async function load() {
  const plant = PLANTS[process.env.PLANT ?? ""];
  if (!plant) return import(pathToFileURL(FILE).href);
  const text = readFileSync(FILE, "utf8");
  if (!text.includes(plant[0])) throw new Error(`the plant ${process.env.PLANT} no longer matches course-progress.js`);
  const copy = join(dirname(FILE), `.planted-${process.pid}.js`);
  writeFileSync(copy, text.replace(plant[0], plant[1]));
  try {
    return await import(pathToFileURL(copy).href);
  } finally {
    rmSync(copy, { force: true });
  }
}
const { courseProgress, READY_KINDS } = await load();

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const { pack, plan: raw } = syntheticCourse([{ id: "bread", needs: [] }, { id: "milk", needs: ["bread"] }, { id: "cheese", needs: ["milk"], optional: true }]);
const packs = { test: pack };
const { plan, errors } = checkCourse(raw, { places: PLACES, packs });
if (!plan) throw new Error(`the made-up course is refused: ${errors.map((e) => e.message).join("; ")}`);
const course = { language: "it", plan };

const run = (done = new Set(), { tiers = {}, testedOut = new Set() } = {}) =>
  courseProgress(course, { packs, stopDone: (key) => done.has(key), itemTier: (item) => tiers[item] ?? 0, testedOut });
const unit = (p, id) => p.units.find((u) => u.id === id);
const keysOf = (id) => {
  const u = plan.units.find((one) => one.id === id);
  return u.path.map((stop) => stopKey(u, stop));
};

// A newcomer.
let p = run();
check("a newcomer: the start is open, every other unit locked", unit(p, "bread").state === "open" && unit(p, "milk").state === "locked" && unit(p, "cheese").state === "locked", p.units.map((u) => `${u.id}=${u.state}`).join(" "));
check("a newcomer goes on with the start, at its first lesson", p.current?.id === "bread" && p.next?.key === "lesson:test/bread1", `${p.current?.id} ${p.next?.key}`);
check("a stop's title comes from its pack", unit(p, "bread").stops[0].title === pack.lessons.find((l) => l.id === "bread1").title && unit(p, "bread").stops.some((s) => s.kind === "test" && s.title === "Unit test"), unit(p, "bread").stops.map((s) => s.title).join(", "));
check("only lessons are ready now; story, speaking, speed round and unit test are coming", JSON.stringify([...READY_KINDS]) === '["lesson"]' && unit(p, "bread").stops.every((s) => s.ready === (s.kind === "lesson")), unit(p, "bread").stops.map((s) => `${s.kind}:${s.ready}`).join(" "));

// Lessons done, one after another.
const bread = keysOf("bread");
p = run(new Set([bread[0]]));
check("one lesson done: the unit's next stop is its story, coming; the next one to play is its second lesson", unit(p, "bread").next?.key === "story:test/bread-story" && !unit(p, "bread").next.ready && p.next?.key === "lesson:test/bread2" && unit(p, "bread").stops[0].done, `${unit(p, "bread").next?.key} / ${p.next?.key}`);
const lessonsOnly = new Set(bread.filter((k) => k.startsWith("lesson:")));
p = run(lessonsOnly);
check("every lesson done but not the rest: the unit isn't done, and nothing playable is offered next", unit(p, "bread").state === "open" && p.current?.id === "bread" && p.next === null && unit(p, "bread").next !== null, `${unit(p, "bread").state} next=${p.next?.key}`);

// The whole path done.
p = run(new Set(bread));
check("the whole path done: the unit is done and opens the next one", unit(p, "bread").state === "done" && unit(p, "milk").state === "open" && unit(p, "bread").next === null, `${unit(p, "bread").state} ${unit(p, "milk").state}`);
check("then the learner goes on with the next unit's first lesson", p.current?.id === "milk" && p.next?.key === "lesson:test/milk1", `${p.current?.id} ${p.next?.key}`);
p = run(new Set([...bread, ...keysOf("milk")]));
check("with every required unit done, an optional one is next", p.current?.id === "cheese", p.current?.id);
p = run(new Set([...bread, ...keysOf("milk"), ...keysOf("cheese")]));
check("everything done: nothing to go on with", p.current === null && p.next === null, p.current?.id);

// Tested out.
p = run(new Set(), { testedOut: new Set(["bread"]) });
check("a unit tested out is done and opens the next", unit(p, "bread").state === "done" && unit(p, "milk").state === "open" && p.current?.id === "milk", `${unit(p, "bread").state} ${p.current?.id}`);

// A unit's tier: the highest that 80% of its items have reached.
const items = pack.lessons.filter((l) => l.id.startsWith("bread")).flatMap((l) => [...l.words.map((w) => `w:${w.lemma}`), ...(l.phrases ?? []).map((c) => `c:${c}`)]);
check("a unit's items are its lessons' words and phrases", unit(run(), "bread").items === new Set(items).size, `${unit(run(), "bread").items} against ${new Set(items).size}`);
const tiers = Object.fromEntries(items.map((item, i) => [item, i < Math.ceil(items.length * 0.8) ? 4 : 1]));
check("80% at tier 4 and the rest at 1: the unit is tier 4", unit(run(new Set(), { tiers }), "bread").tier === 4, unit(run(new Set(), { tiers }), "bread").tier);
const fewer = Object.fromEntries(items.map((item, i) => [item, i < Math.ceil(items.length * 0.8) - 1 ? 4 : 1]));
check("one item short of 80% at tier 4: the unit is tier 1", unit(run(new Set(), { tiers: fewer }), "bread").tier === 1, unit(run(new Set(), { tiers: fewer }), "bread").tier);
const oneHigh = Object.fromEntries(items.map((item, i) => [item, i === 0 ? 8 : 0]));
check("one item at Diamond doesn't lift a unit nobody has practised", unit(run(new Set(), { tiers: oneHigh }), "bread").tier === 0, unit(run(new Set(), { tiers: oneHigh }), "bread").tier);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

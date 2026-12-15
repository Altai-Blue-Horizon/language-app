// The app's own checks on the drafts, without touching library/ours.json: node content-drafts/italian/tools/check.mjs
// checkPack on every draft pack, lessonProblems on every lesson, checkCourse on the draft course plan (A1 from packs/, the rest from here).
// and each speaking task's model answer against its own parts. PLANT=order|size|pack|model runs it on a planted mistake, which must fail. Exit 0 = no problem.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkPack } from "../../../public/js/study/pack-format.js";
import { partsSaid } from "../../../public/js/study/stop-rules.js";
import { checkCourse, lessonProblems } from "../../../public/js/study/course-plan.js";

const draft = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(draft, "../..");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const raw = { "it-a1": read(existsSync(join(draft, "packs/it-a1.json")) && !process.env.LIVE_A1 ? join(draft, "packs/it-a1.json") : join(root, "packs/it-a1.json")) };
for (const id of ["it-a2", "it-b1"]) if (existsSync(join(draft, `packs/${id}.json`))) raw[id] = read(join(draft, `packs/${id}.json`));
const plan = read(join(draft, "courses/it.json"));
const plant = process.env.PLANT;
const last = raw[Object.keys(raw).at(-1)];
if (plant === "pack") last.items[0].gap.options = last.items[0].gap.options.map((o) => `${o}x`);
if (plant === "size") last.lessons[0].words = [];
if (plant === "model") last.tasks[0].model.text = "Ciao.";
if (plant === "order") plan.units.at(-1).path.unshift(...plan.units.at(-1).path.splice(-3, 1));
let bad = 0;
const say = (where, list) => { for (const e of list) { bad++; console.log(`${where}: ${typeof e === "string" ? e : `${e.at} ${e.message}`}`); } };
const packs = {};
const installed = [];
for (const [id, pack] of Object.entries(raw)) {
  const { pack: kept, errors, warnings } = checkPack(pack, { installed });
  say(id, errors);
  for (const w of warnings) console.log(`${id}: warning: ${w.at} ${w.message}`);
  packs[id] = kept ?? pack;
  if (kept) installed.push({ ...kept, builtIn: true });
  for (const lesson of packs[id].lessons) say(`${id}/${lesson.id}`, lessonProblems(lesson, packs[id]));
  // a speaking task's own model answer passes every part of it, by the app's own rule
  for (const task of packs[id].tasks ?? []) partsSaid(task, task.model?.text ?? "", "it").forEach((ok, p) => { if (!ok && id === "it-a1") console.log(`known in A1, see a1-changes.md: ${task.id} misses "${task.parts[p].says}"`); else if (!ok) say(`${id}/${task.id}`, [`the model answer misses "${task.parts[p].says}"`]); });
}
const places = read(join(root, `library/places/${plan.map}.json`)).places;
const live = read(join(root, "library/courses/it.json"));
// Units whose pack isn't written yet are planned only: checked without their lessons' content (ids, places, needs, the shape of the path).
const written = (unit) => unit.path.every((stop) => { const ref = stop.lesson ?? stop.story ?? stop.speaking; return !ref || packs[ref.split("/")[0]]; });
const planned = plan.units.filter((u) => !written(u));
if (planned.length) {
  const stand = {};
  for (const u of planned) for (const stop of u.path) for (const [kind, key] of [["lesson", "lessons"], ["story", "stories"], ["speaking", "tasks"]]) if (stop[kind]) { const [p, id] = stop[kind].split("/"); ((stand[p] ??= { lessons: [], stories: [], tasks: [], items: [] })[key]).push({ id }); }
  const { errors: shape } = checkCourse(plan, { places, packs: { ...packs, ...stand } });
  say("planned units", shape.filter((e) => !/new items: a lesson has/.test(e.message)));
  console.log(`planned only, content not written: ${planned.map((u) => u.id).join(", ")}`);
  plan.units = plan.units.filter(written);
}
const { errors } = checkCourse(plan, { places, packs, everUsed: [...live.units.map((u) => u.id), ...(live.removed ?? [])] });
say("course", errors);
console.log(bad ? `${bad} problems` : `no problems: ${plan.units.length} units, ${Object.entries(packs).map(([id, p]) => `${id} ${p.lessons.length} lessons ${p.items.length} sentences`).join(", ")}`);
process.exit(bad ? 1 : 0);

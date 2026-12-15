// Puts the planned B1 units (source/it-b1/plan.txt) into courses/it.json, in the course format: node content-drafts/italian/tools/plan-b1.mjs
// Only while packs/it-b1.json isn't written: after that build.mjs does it. The path is A2's: two lessons, story, two lessons, task, speed, test.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const draft = join(dirname(fileURLToPath(import.meta.url)), "..");
if (existsSync(join(draft, "packs/it-b1.json"))) throw new Error("it-b1 is written: run build.mjs it-b1 instead.");
const units = [];
for (const line of readFileSync(join(draft, "source/it-b1/plan.txt"), "utf8").split("\n")) {
  if (line.startsWith("unit: ")) { const [id, title, place, canDo] = line.slice(6).split("|").map((s) => s.trim()); units.push({ id, title, canDo, place, lessons: [] }); }
  if (line.startsWith("lesson: ")) units.at(-1).lessons.push(line.slice(8).split("|")[0].trim());
}
const path = join(draft, "courses/it.json");
const plan = JSON.parse(readFileSync(path, "utf8"));
const ids = new Set(units.map((u) => u.id));
plan.units = plan.units.filter((u) => !ids.has(u.id) && !u.path[0].lesson.startsWith("it-b1/"));
let before = plan.units.at(-1).id;
for (const { id, title, canDo, place, lessons } of units) {
  const [a, b, c, d] = lessons.map((l) => ({ lesson: `it-b1/${l}` }));
  plan.units.push({ id, title, canDo, place, needs: [before], path: [a, b, { story: `it-b1/${id}-storia` }, c, d, { speaking: `it-b1/${id}-racconta` }, { speed: true }, { test: true }] });
  before = id;
}
writeFileSync(path, `${JSON.stringify(plan, null, 1)}\n`);
console.log(`${units.length} B1 units planned, ${units.reduce((n, u) => n + u.lessons.length, 0)} lessons`);

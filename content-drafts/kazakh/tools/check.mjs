// The repo's own checks on the drafts (checkPack, checkCourse, lessonProblems), without touching library/ours.json.
//   node content-drafts/kazakh/tools/check.mjs      exit 0 = no problem
// Units whose pack is written are checked whole. Units only planned are checked as a network (ids, needs, places, paths) with
// stand-in lessons, since their content doesn't exist yet. Every pack is also checked for mixed scripts, and its Latin conversion.
import { existsSync, readFileSync } from "node:fs";
import { checkPack } from "../../../public/js/study/pack-format.js";
import { checkCourse, checkPlaces, lessonProblems } from "../../../public/js/study/course-plan.js";
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
let bad = 0;
const say = (name, problems) => {
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}`);
  for (const p of problems) console.log(`     ${typeof p === "string" ? p : `${p.at} ${p.message}`}`);
  bad += problems.length;
};
const plan = read("../courses/kk.json");
const placesFile = read("../places/kk.json");
const { places, errors: placeErrors } = checkPlaces(placesFile);
say("places/kk.json", placeErrors);
const packs = {};
const LATIN = read("./letters.json");
const latinOf = new Map(LATIN.flatMap(({ letter, latin }) => [[letter, latin]]));
for (const level of ["a1", "a2", "b1"]) {
  if (!existsSync(new URL(`../packs/kk-${level}.json`, import.meta.url))) { console.log(`--   kk-${level}: planned, not written`); continue; }
  const raw = read(`../packs/kk-${level}.json`);
  const { pack, errors, warnings } = checkPack(raw, { installed: Object.values(packs) });
  say(`kk-${level}: checkPack`, errors);
  for (const w of warnings) { console.log(`     warning ${w.at} ${w.message}`); bad++; }
  if (!pack) continue;
  packs[pack.id] = pack;
  say(`kk-${level}: lessonProblems`, pack.lessons.flatMap((l) => lessonProblems(l, pack).map((m) => `${l.id}: ${m}`)));
  // One script in a field, and every letter has its Latin.
  const kk = [...Object.keys(pack.words), ...Object.values(pack.chunks).map((c) => c.text), ...pack.items.flatMap((i) => [i.text, ...i.wrong, ...i.gap.options]), ...pack.stories.flatMap((s) => [s.title, ...s.lines.map((l) => l.text)]), ...pack.tasks.flatMap((t) => [t.model.text, ...t.parts.flatMap((p) => p.accept)]), ...pack.lessons.map((l) => l.title)];
  say(`kk-${level}: Cyrillic only, and converts to Latin`, kk.flatMap((text) => (/\p{Script=Latin}/u.test(text) ? [`Latin letters in "${text}"`] : [...text.toLowerCase()].filter((c) => /\p{Script=Cyrillic}/u.test(c) && latinOf.get(c) === undefined).map((c) => `no Latin for ${c} in "${text}"`))));
}
const written = new Set(Object.keys(packs));
const packOf = (unit) => unit.path.map((s) => s.lesson ?? s.story ?? s.speaking).find(Boolean).split("/")[0];
const firstLesson = (unit) => unit.path.find((s) => s.lesson).lesson.split("/")[1];
const done = { ...plan, units: plan.units.filter((u) => written.has(packOf(u)) && packs[packOf(u)].lessons.some((l) => l.id === firstLesson(u))) };
if (done.units.length) say(`courses/kk.json: checkCourse on the ${done.units.length} written units`, checkCourse(done, { places: places ?? {}, packs }).errors);
// The planned units with stand-in content: one made-up word per new item, so only the plan itself can fail.
const stand = {};
for (const unit of plan.units) for (const stop of unit.path) {
  const [kind] = Object.keys(stop); if (!["lesson", "story", "speaking"].includes(kind)) continue;
  const [p, id] = stop[kind].split("/");
  const pack = (stand[p] ??= { lessons: [], stories: [], tasks: [], items: [] });
  const w = (n) => `${id}-${n}`;
  if (kind === "lesson") {
    const own = Array.from({ length: 8 }, (_, n) => ({ id: w(n), words: [[w(n), w(n)]] }));
    pack.items.push(...own); pack.lessons.push({ id, words: own.map((i) => ({ lemma: i.id, forms: [i.id] })), phrases: [], items: own.map((i) => i.id) });
  } else if (kind === "story") pack.stories.push({ id, lines: [], glossed: {}, questions: [] });
  else pack.tasks.push({ id, model: { words: [] } });
}
say(`courses/kk.json: the whole plan as a network (${plan.units.length} units)`, checkCourse(plan, { places: places ?? {}, packs: stand }).errors);
console.log(bad ? `${bad} problem(s)` : "no problems");
process.exit(bad ? 1 : 0);

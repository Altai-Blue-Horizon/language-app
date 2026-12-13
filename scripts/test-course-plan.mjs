// Course plans (public/js/study/course-plan.js, docs/course-format.md): a sound plan passes, and each rule refuses the
// plan that breaks it, with a message naming the unit. Also the build: a plan with an error stops scripts/build-library.mjs.
//   node scripts/test-course-plan.mjs   (exit 0 = pass)
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkCourse, checkPlaces, lessonProblems, lessonsOf } from "../public/js/study/course-plan.js";
import { PLACES, syntheticCourse } from "./fixtures/synthetic-course.mjs";
import { buildLibrary } from "./build-library.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

// A made-up course (scripts/fixtures/synthetic-course.mjs): hello (the start), bread after it, wine after bread, and the
// sea as an optional dead end after hello. Each unit: two lessons of 15 words, a story, a speaking task, speed, the test.
const SHAPE = [
  { id: "hello", needs: [] },
  { id: "bread", needs: ["hello"] },
  { id: "wine", needs: ["bread"] },
  { id: "sea", needs: ["hello"], optional: true },
];
const fresh = () => syntheticCourse(SHAPE);
const sound = () => fresh().plan;
const pack = fresh().pack;
const places = PLACES;
const run = (plan, options = {}, packHere = pack) => checkCourse(plan, { places, packs: { test: packHere }, ...options });
const refuses = (name, change, pattern, options) => {
  const plan = sound();
  change(plan);
  const { plan: kept, errors } = run(plan, options);
  const hit = errors.some((e) => pattern.test(e.message));
  check(name, !kept && hit, kept ? "it was accepted" : errors.map((e) => e.message).join(" | "));
};
// A rule on the content: break the pack, check, put it back.
const refusesPack = (name, change, pattern) => {
  const broken = fresh().pack;
  change(broken);
  const { plan: kept, errors } = run(sound(), {}, broken);
  check(name, !kept && errors.some((e) => pattern.test(e.message)), kept ? "it was accepted" : errors.map((e) => e.message).join(" | "));
};
const unit = (plan, id) => plan.units.find((one) => one.id === id);

{
  const { plan, errors } = run(sound());
  check("a sound plan passes", plan && !errors.length, errors.map((e) => e.message).join(" | "));
  check("a sound plan is kept as written", plan && JSON.stringify(plan.units) === JSON.stringify(sound().units), JSON.stringify(plan?.units?.[0]));
  check("lessonsOf lists a unit's lessons in path order", JSON.stringify(lessonsOf(sound().units[1])) === JSON.stringify(["test/bread1", "test/bread2"]));
}
refuses("a plan of version 1 is refused", (p) => (p.version = 1), /version 2/);

// The network.
refuses("two starts are refused", (p) => (unit(p, "sea").needs = []), /Exactly one unit needs nothing/);
refuses("no start is refused", (p) => (unit(p, "hello").needs = ["wine"]), /Exactly one unit needs nothing|circle/);
refuses("a circle is refused", (p) => {
  unit(p, "bread").needs = ["hello", "wine"];
}, /circle: (bread → wine → bread|wine → bread → wine)/);
refuses("needing an unknown unit is refused", (p) => (unit(p, "wine").needs = ["nowhere"]), /wine needs nowhere, which isn't a unit/);
refuses("a required unit needing an optional one is refused", (p) => (unit(p, "wine").needs = ["bread", "sea"]), /wine is required but needs sea, which is optional/);
{
  const { plan, pack: own } = syntheticCourse([{ id: "hello", needs: [] }, { id: "sea", needs: ["hello"], optional: true }, { id: "beach", needs: ["sea"], optional: true }]);
  const ok = checkCourse(plan, { places, packs: { test: own } });
  check("an optional unit may build on another optional unit", ok.plan, ok.errors.map((e) => e.message).join(" | "));
}

// The fields.
refuses("a place not on the map is refused", (p) => (unit(p, "bread").place = "atlantis"), /bread's place "atlantis" isn't on the map/);
refuses("a unit without its can-do goal is refused", (p) => delete unit(p, "bread").canDo, /bread has a can-do goal/);
refuses("two units with one id are refused", (p) => (unit(p, "wine").id = "bread"), /Two units are called bread/);
refuses("a bad id is refused", (p) => (unit(p, "bread").id = "Bread!"), /lowercase letters, digits and dashes/);
refuses("optional other than true is refused", (p) => (unit(p, "sea").optional = "yes"), /optional is true, or left out/);

// The path.
refuses("a unit without a path is refused", (p) => (unit(p, "bread").path = []), /bread has a path of stops/);
refuses("a path without a lesson is refused", (p) => (unit(p, "bread").path = [{ speed: true }, { test: true }]), /bread has at least one lesson/);
refuses("a stop of an unknown kind is refused", (p) => unit(p, "bread").path.splice(1, 0, { quiz: "test/x" }), /bread's stop 2 is one of/);
refuses("a stop with two kinds is refused", (p) => (unit(p, "bread").path[0] = { lesson: "test/bread1", story: "test/bread-story" }), /bread's stop 1 is one of/);
refuses("a path that doesn't end with its test is refused", (p) => unit(p, "bread").path.pop(), /bread's path ends with its unit test/);
refuses("a path with two tests is refused", (p) => unit(p, "bread").path.splice(1, 0, { test: true }), /bread's path ends with its unit test, and has only that one/);
refuses("a speed round before any lesson is refused", (p) => unit(p, "bread").path.unshift({ speed: true }), /bread's speed round comes after a lesson/);
refuses("a lesson not in the packs is refused", (p) => (unit(p, "bread").path[0] = { lesson: "test/zz" }), /test\/zz isn't a lesson in the packs/);
refuses("a story not in the packs is refused", (p) => (unit(p, "bread").path[1] = { story: "test/zz" }), /test\/zz isn't a story in the packs/);
refuses("a speaking task not in the packs is refused", (p) => (unit(p, "bread").path.at(-3).speaking = "test/zz"), /test\/zz isn't a speaking task in the packs/);
refuses("a lesson in two units is refused", (p) => unit(p, "wine").path.unshift({ lesson: "test/bread1" }), /test\/bread1 is in (bread|wine) already/);

// Lessons on their own.
refusesPack("a lesson with too few new items is refused", (pk) => {
  const lesson = pk.lessons.find((l) => l.id === "bread2");
  lesson.words.splice(11);
  lesson.items.splice(11);
}, /test\/bread2: it has 11 new items: a lesson has 12 to 20/);
refusesPack("a lesson with too many new items is refused", (pk) => {
  const lesson = pk.lessons.find((l) => l.id === "bread2");
  for (let k = 16; k <= 21; k++) {
    lesson.words.push({ lemma: `bread2w${k}`, forms: [`bread2w${k}`], means: "x" });
    pk.items.push({ id: `bread2-s${k}`, words: [[`bread2w${k}`, `bread2w${k}`]] });
    lesson.items.push(`bread2-s${k}`);
  }
}, /test\/bread2: it has 21 new items/);
refusesPack("a new item no sentence uses is refused", (pk) => pk.lessons.find((l) => l.id === "bread2").words.push({ lemma: "orphan", forms: ["orphan"], means: "x" }), /"orphan" is taught but no sentence of the lesson uses it/);
refusesPack("a new item with no sentence of its own session is refused", (pk) => {
  // bread2w2's only sentence also uses bread2w5, which comes later: a session ending after bread2w2 couldn't practise it.
  const lesson = pk.lessons.find((l) => l.id === "bread2");
  const item = pk.items.find((i) => i.id === "bread2-s2");
  item.words.push(["bread2w5", "bread2w5"]);
  lesson.items.splice(lesson.items.indexOf("bread2-s2"), 1);
  lesson.items.splice(2, 0, "bread2-s2"); // before bread2-s5, so bread2w5 first comes here, after bread2w2
}, /"bread2w2" has no sentence of its own session/);

{
  // A lesson teaching a new form of a known word (sei, after sono): only that form counts as using it.
  const words = Array.from({ length: 11 }, (_, k) => ({ lemma: `w${k}`, forms: [`w${k}`], means: "x" }));
  const items = words.map((w, k) => ({ id: `s${k}`, words: [[`w${k}`, `w${k}`]] }));
  const lesson = { id: "l", words: [...words, { lemma: "essere", forms: ["sei"], means: "sei = you are" }], phrases: [], items: [...items.map((i) => i.id), "sono"] };
  const pk = { items: [...items, { id: "sono", words: [["Sono", "essere"], ["w0", "w0"]] }] };
  check("a form the lesson doesn't list doesn't count as using its new item", lessonProblems(lesson, pk).some((m) => /"essere" is taught but no sentence of the lesson uses it/.test(m)), lessonProblems(lesson, pk).join(" | "));
  pk.items.push({ id: "sei", words: [["Sei", "essere"], ["w1", "w1"]] });
  lesson.items.push("sei");
  check("…and the listed form does", !lessonProblems(lesson, pk).length, lessonProblems(lesson, pk).join(" | "));
}

// Words and phrases taught first, on every route.
refuses("a word taught only on another route is refused", (p) => {
  unit(p, "wine").needs = ["hello"]; // wine no longer comes after bread, but its sentences and story use bread's words
}, /wine and the units it needs don't teach first/);
refuses("a word taught in a later lesson of the same unit is refused", (p) => {
  const path = unit(p, "bread").path;
  [path[0], path[2]] = [path[2], path[0]]; // bread2 first: its sentences use bread1's words
}, /test\/bread2's sentence .* uses "bread1w/);
{
  // A word taught only in an optional dead end (sea), used by a required unit after it.
  const { plan, pack: own } = syntheticCourse([{ id: "hello", needs: [] }, { id: "sea", needs: ["hello"], optional: true }, { id: "wine", needs: ["sea"] }]);
  unit(plan, "wine").needs = ["hello"];
  const { plan: kept, errors } = checkCourse(plan, { places, packs: { test: own } });
  check("a word taught only in a dead end is refused for a unit after it", !kept && errors.some((e) => /"sea1w\d+", which wine/.test(e.message)), errors.map((e) => e.message).join(" | "));
}
refusesPack("a phrase not taught first is refused", (pk) => (pk.items.find((i) => i.id === "bread1-s3").chunks = ["c:al-mare"]), /uses the phrase al-mare/);
check("a word with no lemma (not one to learn) is never asked for", (() => {
  const own = fresh().pack;
  own.items.find((i) => i.id === "bread1-s3").words.push(["e", null]);
  return run(sound(), {}, own).errors.every((e) => !/"e"/.test(e.message));
})());

// Stories and speaking tasks.
refusesPack("a story word not taught first and not glossed is refused", (pk) => pk.stories.find((s) => s.id === "bread-story").lines[0].words.push(["wine1w1", "wine1w1"]), /test\/bread-story uses "wine1w1".*glossed/);
{
  // One glossed new word in a story of 13 words passes (under 5%? no: 1 in 13 is 8%); in a story of 25 it does.
  const own = fresh().pack;
  const story = own.stories.find((s) => s.id === "bread-story");
  for (let n = 0; n < 4; n++) story.lines.push({ text: "…", means: "…", words: [["hello1w1", "hello1w1"], ["hello1w2", "hello1w2"], ["hello1w3", "hello1w3"]] });
  story.lines[0].words.push(["piazza", "piazza"]);
  story.glossed = { piazza: "square" };
  const ok = run(sound(), {}, own);
  check("a glossed new word in a story passes, under 5% of its words", ok.plan, ok.errors.map((e) => e.message).join(" | "));
  story.lines.splice(1);
  const many = run(sound(), {}, own);
  check("a story with more than 5% new words is refused", !many.plan && many.errors.some((e) => /new words in \d+: at most 5%/.test(e.message)), many.errors.map((e) => e.message).join(" | "));
}
refusesPack("a story that glosses a taught word is refused", (pk) => (pk.stories.find((s) => s.id === "bread-story").glossed = { hello1w1: "x" }), /glosses "hello1w1", which is taught already/);
refusesPack("a story outside the start with too few earlier words is refused", (pk) => {
  const story = pk.stories.find((s) => s.id === "bread-story");
  story.lines = [{ text: "…", means: "…", words: Array.from({ length: 12 }, (_, k) => [`bread1w${k + 1}`, `bread1w${k + 1}`]) }];
}, /takes 0 of its 12 words from earlier units: at least a third/);
refusesPack("a speaking task's model with an untaught word is refused", (pk) => pk.tasks.find((t) => t.id === "bread-say").model.words.push(["wine1w2", "wine1w2"]), /test\/bread-say's model answer uses "wine1w2"/);

// Ids from earlier versions.
refuses("a unit id that disappears without being listed as removed is refused", (p) => p.units.splice(3, 1), /sea was a unit before/, { everUsed: ["hello", "bread", "wine", "sea"] });
{
  const p = sound();
  p.units.splice(3, 1);
  p.removed = ["sea"];
  const { plan, errors } = run(p, { everUsed: ["hello", "bread", "wine", "sea"] });
  check("a removed unit listed in removed passes", plan, errors.map((e) => e.message).join(" | "));
}
refuses("a removed id used again is refused", (p) => (p.removed = ["sea"]), /sea is listed as removed/);

// Places lists.
{
  const italy = JSON.parse(readFileSync(new URL("../library/places/italy.json", import.meta.url), "utf8"));
  const { places: kept, errors } = checkPlaces(italy);
  check("the Italian map's places pass", kept, errors.map((e) => `${e.at}: ${e.message}`).join(" | "));
  const broken = structuredClone(italy);
  broken.places.roma.lat = 141.9;
  check("a place off the globe is refused", !checkPlaces(broken).places);
  const nameless = structuredClone(italy);
  nameless.places.roma.name = "";
  check("a place without a name is refused", !checkPlaces(nameless).places);
}

// The build: our Italian course plan as it is passes and is kept; the same plan with a place off the map stops the build.
{
  const plan = JSON.parse(readFileSync(new URL("../library/courses/it.json", import.meta.url), "utf8"));
  const dir = mkdtempSync(join(tmpdir(), "courses-"));
  try {
    writeFileSync(join(dir, "it.json"), JSON.stringify(plan));
    let built = null;
    let refused = "";
    try {
      built = await buildLibrary({ coursesDir: dir });
    } catch (error) {
      refused = error.message;
    }
    check("the build checks a sound plan and keeps it", built?.courses.it?.units.length === plan.units.length, refused || JSON.stringify(Object.keys(built?.courses ?? {})));
    plan.units[0].place = "atlantis";
    writeFileSync(join(dir, "it.json"), JSON.stringify(plan));
    let stopped = null;
    try {
      await buildLibrary({ coursesDir: dir });
    } catch (error) {
      stopped = error.message;
    }
    check("the build stops on a plan with an error", stopped && /course plan is refused/.test(stopped) && /atlantis/.test(stopped), stopped ?? "it built");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

// Course plans (public/js/study/course-plan.js, docs/course-format.md): a sound plan passes, and each rule refuses the
// plan that breaks it, with a message naming the unit. Also the build: a plan with an error stops scripts/build-library.mjs.
//   node scripts/test-course-plan.mjs   (exit 0 = pass)
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkCourse, checkPlaces } from "../public/js/study/course-plan.js";
import { buildLibrary } from "./build-library.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

// A small test language: three lessons over four units. Lesson a teaches ciao; b teaches pane and uses ciao; c teaches
// vino and uses pane; d (optional) teaches mare and uses ciao.
const word = (lemma) => ({ lemma, forms: [lemma], means: lemma });
const pack = {
  id: "test",
  lessons: [
    { id: "a", words: [word("ciao")], items: ["a1"] },
    { id: "b", words: [word("pane")], items: ["b1"] },
    { id: "c", words: [word("vino")], items: ["c1"] },
    { id: "d", words: [word("mare")], phrases: ["al-mare"], items: ["d1"] },
  ],
  items: [
    { id: "a1", words: [["Ciao", "ciao"]] },
    { id: "b1", words: [["Ciao", "ciao"], ["pane", "pane"]] },
    { id: "c1", words: [["pane", "pane"], ["e", null], ["vino", "vino"]] },
    { id: "d1", words: [["Ciao", "ciao"], ["mare", "mare"]], chunks: ["c:al-mare"] },
  ],
};
const places = { roma: { name: "Roma", lat: 41.9, lon: 12.5 }, milano: { name: "Milano", lat: 45.46, lon: 9.19 }, bari: { name: "Bari", lat: 41.12, lon: 16.87 } };
const sound = () => ({
  format: "abh-course",
  version: 1,
  language: "it",
  map: "italy",
  units: [
    { id: "hello", title: "Hello", place: "roma", needs: [], lessons: ["test/a"] },
    { id: "bread", title: "Bread", place: "milano", needs: ["hello"], lessons: ["test/b"] },
    { id: "wine", title: "Wine", place: "milano", needs: ["bread"], lessons: ["test/c"] },
    { id: "sea", title: "The sea", place: "bari", needs: ["hello"], optional: true, lessons: ["test/d"] },
  ],
  removed: [],
});
const run = (plan, options = {}) => checkCourse(plan, { places, packs: { test: pack }, ...options });
const refuses = (name, change, pattern, options) => {
  const plan = sound();
  change(plan);
  const { plan: kept, errors } = run(plan, options);
  const hit = errors.some((e) => pattern.test(e.message));
  check(name, !kept && hit, kept ? "it was accepted" : errors.map((e) => e.message).join(" | "));
};

{
  const { plan, errors } = run(sound());
  check("a sound plan passes", plan && !errors.length, errors.map((e) => e.message).join(" | "));
  check("a sound plan is kept as written", plan && JSON.stringify(plan.units) === JSON.stringify(sound().units), JSON.stringify(plan?.units));
}

// The network.
refuses("two starts are refused", (p) => (p.units[3].needs = []), /Exactly one unit needs nothing/);
refuses("no start is refused", (p) => (p.units[0].needs = ["wine"]), /Exactly one unit needs nothing|circle/);
refuses("a circle is refused", (p) => {
  p.units[1].needs = ["hello", "wine"];
}, /circle: (bread → wine → bread|wine → bread → wine)/);
refuses("needing an unknown unit is refused", (p) => (p.units[2].needs = ["nowhere"]), /wine needs nowhere, which isn't a unit/);
refuses("a required unit needing an optional one is refused", (p) => (p.units[2].needs = ["bread", "sea"]), /wine is required but needs sea, which is optional/);
{
  // A dead end after a dead end.
  const ok = run({
    ...sound(),
    units: [
      { id: "hello", title: "Hello", place: "roma", needs: [], lessons: ["test/a"] },
      { id: "sea", title: "The sea", place: "bari", needs: ["hello"], optional: true, lessons: ["test/d"] },
      { id: "beach", title: "Beach", place: "bari", needs: ["sea"], optional: true, lessons: ["test/b"] },
    ],
  });
  check("an optional unit may build on another optional unit", ok.plan, ok.errors.map((e) => e.message).join(" | "));
}

// The fields.
refuses("a place not on the map is refused", (p) => (p.units[1].place = "atlantis"), /bread's place "atlantis" isn't on the map/);
refuses("a lesson not in the packs is refused", (p) => (p.units[1].lessons = ["test/zz"]), /test\/zz isn't a lesson in the packs/);
refuses("a lesson in two units is refused", (p) => (p.units[2].lessons = ["test/c", "test/b"]), /test\/b is in bread already/);
refuses("two units with one id are refused", (p) => (p.units[2].id = "bread"), /Two units are called bread/);
refuses("a unit without lessons is refused", (p) => (p.units[1].lessons = []), /bread has at least one lesson/);
refuses("a bad id is refused", (p) => (p.units[1].id = "Bread!"), /lowercase letters, digits and dashes/);
refuses("optional other than true is refused", (p) => (p.units[3].optional = "yes"), /optional is true, or left out/);

// Words and phrases taught first, on every route.
refuses("a word taught only on another route is refused", (p) => {
  p.units[2].needs = ["hello"]; // wine no longer comes after bread, but its sentence uses pane
}, /test\/c's sentence c1 uses "pane", which wine and the units it needs don't teach first/);
refuses("a word taught in a later lesson of the same unit is refused", (p) => {
  p.units[1].lessons = ["test/c", "test/b"];
  p.units.splice(2, 1);
}, /test\/c's sentence c1 uses "pane"/);
{
  // pane is taught only in an optional dead end (sea); the required unit wine uses it.
  const { plan, errors } = run({
    ...sound(),
    units: [
      { id: "hello", title: "Hello", place: "roma", needs: [], lessons: ["test/a"] },
      { id: "sea", title: "The sea", place: "bari", needs: ["hello"], optional: true, lessons: ["test/b"] },
      { id: "wine", title: "Wine", place: "milano", needs: ["hello"], lessons: ["test/c"] },
    ],
  });
  check("a word taught only in a dead end is refused for a unit after it", !plan && errors.some((e) => /test\/c's sentence c1 uses "pane", which wine/.test(e.message)), errors.map((e) => e.message).join(" | "));
}
{
  const p = sound();
  pack.lessons[3].phrases = [];
  const { errors } = run(p);
  pack.lessons[3].phrases = ["al-mare"];
  check("a phrase not taught first is refused", errors.some((e) => /uses the phrase al-mare/.test(e.message)), errors.map((e) => e.message).join(" | "));
}
check("a word with no lemma (not one to learn) is never asked for", run(sound()).errors.every((e) => !/"e"/.test(e.message)));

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

// The build: Lexicommons' Italian path as a chain of units passes; the same plan with a place off the map stops the build.
{
  const pathIt = JSON.parse(readFileSync(new URL("../packs/path-it.json", import.meta.url), "utf8"));
  const placeIds = ["roma", "milano", "torino", "genova", "venezia", "bologna", "firenze", "napoli"];
  const units = pathIt.units.map((unit, i) => ({
    id: unit.id,
    title: unit.title,
    place: placeIds[i % placeIds.length],
    needs: i ? [pathIt.units[i - 1].id] : [],
    lessons: pathIt.lessons.filter((l) => l.unit === unit.id).map((l) => `path-it/${l.id}`),
  }));
  const plan = { format: "abh-course", version: 1, language: "it", map: "italy", units, removed: [] };
  const dir = mkdtempSync(join(tmpdir(), "courses-"));
  try {
    writeFileSync(join(dir, "it.json"), JSON.stringify(plan));
    let built = null;
    let refused = "";
    try {
      built = await buildLibrary({ coursesDir: dir, ours: { languages: { it: ["starter-it", "path-it"] } } });
    } catch (error) {
      refused = error.message;
    }
    check("the build checks a sound plan and keeps it", built?.courses.it?.units.length === units.length, refused || JSON.stringify(Object.keys(built?.courses ?? {})));
    plan.units[2].place = "atlantis";
    writeFileSync(join(dir, "it.json"), JSON.stringify(plan));
    let stopped = null;
    try {
      await buildLibrary({ coursesDir: dir, ours: { languages: { it: ["starter-it", "path-it"] } } });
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

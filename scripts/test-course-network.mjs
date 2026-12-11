// The Learn map's rules (public/js/study/course-network.js; strategy "The Learn map"): which units are open, done and
// locked, what comes next, what a placement and a test-out mark, and what a learner has learned. Then simulated learners:
// many random routes through a plan, each checked at every lesson (every word it uses is learned or taught in it, an
// optional dead end never blocks anything, and every route finishes the course).
//   node scripts/test-course-network.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { checkCourse } from "../public/js/study/course-plan.js";
import { learnedFrom, nextUnit, unitItems, unitStates, withAncestors } from "../public/js/study/course-network.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const states = (plan, done = [], testedOut = []) => Object.fromEntries(unitStates(plan, { lessonDone: (ref) => done.includes(ref), testedOut: new Set(testedOut) }));

// A small test language: hello is the start; bread and sea (optional) build on it; wine builds on bread.
const word = (lemma) => ({ lemma, forms: [lemma], means: lemma });
const pack = {
  id: "test",
  lessons: [
    { id: "a", words: [word("ciao")], items: ["a1"] },
    { id: "b", words: [word("pane")], items: ["b1"] },
    { id: "b2", words: [word("burro")], items: ["b2"] },
    { id: "c", words: [word("vino")], items: ["c1"] },
    { id: "d", words: [word("mare")], phrases: ["al-mare"], items: ["d1"] },
    { id: "e", words: [word("pesce")], items: ["e1"] },
  ],
  items: [
    { id: "a1", words: [["Ciao", "ciao"]] },
    { id: "b1", words: [["Ciao", "ciao"], ["pane", "pane"]] },
    { id: "b2", words: [["pane", "pane"], ["burro", "burro"]] },
    { id: "c1", words: [["pane", "pane"], ["vino", "vino"]] },
    { id: "d1", words: [["Ciao", "ciao"], ["mare", "mare"]], chunks: ["c:al-mare"] },
    { id: "e1", words: [["vino", "vino"], ["mare", "mare"], ["pesce", "pesce"]] },
  ],
};
const packs = { test: pack };
const plan = {
  format: "abh-course",
  version: 1,
  language: "it",
  map: "italy",
  units: [
    { id: "hello", title: "Hello", place: "roma", needs: [], lessons: ["test/a"] },
    { id: "sea", title: "The sea", place: "bari", needs: ["hello"], optional: true, lessons: ["test/d"] },
    { id: "bread", title: "Bread", place: "milano", needs: ["hello"], lessons: ["test/b", "test/b2"] },
    { id: "wine", title: "Wine", place: "milano", needs: ["bread"], lessons: ["test/c"] },
    { id: "fish", title: "Fish", place: "bari", needs: ["wine", "sea"], optional: true, lessons: ["test/e"] },
  ],
  removed: [],
};
const places = { roma: { name: "Roma", lat: 41.9, lon: 12.5 }, milano: { name: "Milano", lat: 45.46, lon: 9.19 }, bari: { name: "Bari", lat: 41.12, lon: 16.87 } };
check("the test plan passes its checks", checkCourse(plan, { places, packs }).plan);

// Open, done, locked.
check("at first only the start is open", JSON.stringify(states(plan)) === JSON.stringify({ hello: "open", sea: "locked", bread: "locked", wine: "locked", fish: "locked" }), JSON.stringify(states(plan)));
check("finishing the start opens everything that needs only it", JSON.stringify(states(plan, ["test/a"])) === JSON.stringify({ hello: "done", sea: "open", bread: "open", wine: "locked", fish: "locked" }), JSON.stringify(states(plan, ["test/a"])));
check("a unit is done only when every lesson of it is done", states(plan, ["test/a", "test/b"]).bread === "open", JSON.stringify(states(plan, ["test/a", "test/b"])));
check("a unit needing two stays locked while one of them isn't done", states(plan, ["test/a", "test/d"]).fish === "locked" && states(plan, ["test/a", "test/b", "test/b2", "test/c"]).fish === "locked");
check("…and opens once both are", states(plan, ["test/a", "test/b", "test/b2", "test/c", "test/d"]).fish === "open");
check("a unit opens when all it needs is done", states(plan, ["test/a", "test/b", "test/b2"]).wine === "open");
check("an optional dead end left undone blocks nothing", states(plan, ["test/a", "test/b", "test/b2", "test/c"]).wine === "done" && states(plan, ["test/a", "test/b", "test/b2", "test/c"]).sea === "open");
check("a test-out marks a unit done at any time, even a locked one", states(plan, [], ["wine"]).wine === "done");
check("a test-out opens what needs only that unit", states(plan, [], ["hello"]).bread === "open");

// What comes next.
check("next prefers a required unit over an optional one", nextUnit(plan, unitStates(plan, { lessonDone: (r) => r === "test/a" }))?.id === "bread");
check("next offers an optional unit once the required ones are done", nextUnit(plan, unitStates(plan, { lessonDone: (r) => r !== "test/d" && r !== "test/e" }))?.id === "sea");
check("next is nothing when all is done", nextUnit(plan, unitStates(plan, { lessonDone: () => true })) === null);

// Placement and test-out.
check("a placement at a unit marks what it builds on too", JSON.stringify([...withAncestors(plan, ["wine"])].sort()) === '["bread","hello","wine"]', JSON.stringify([...withAncestors(plan, ["wine"])]));
check("a placement never marks an optional unit it doesn't name", !withAncestors(plan, ["wine"]).has("sea"));
{
  const taught = unitItems(plan, packs, "bread");
  check("a test-out puts down every word and sentence of the unit", JSON.stringify([...taught.words]) === '["pane","burro"]' && JSON.stringify(taught.sentences) === '["test/b1","test/b2"]', JSON.stringify({ w: [...taught.words], s: taught.sentences }));
}
{
  const learned = learnedFrom(plan, packs, ["hello", "sea"]);
  check("what's learned is what the done units taught, on this learner's own route", learned.words.has("mare") && learned.phrases.has("al-mare") && !learned.words.has("pane"), JSON.stringify([...learned.words]));
}

// Simulated learners: random routes, half through the small network above, half through Lexicommons' Italian path as a
// chain of 16 units (200 lessons), with a test-out now and then; each checked at every lesson.
const pathIt = JSON.parse(readFileSync(new URL("../packs/path-it.json", import.meta.url), "utf8"));
const chain = pathIt.units.map((unit, i) => ({
  id: unit.id,
  title: unit.title,
  place: "roma",
  needs: i ? [pathIt.units[i - 1].id] : [],
  lessons: pathIt.lessons.filter((l) => l.unit === unit.id).map((l) => `path-it/${l.id}`),
}));
const big = { format: "abh-course", version: 1, language: "it", map: "italy", units: chain, removed: [] };
const bigPacks = { "path-it": pathIt };
check("the simulation's plan passes its checks", checkCourse(big, { places: { roma: places.roma }, packs: bigPacks }).plan);
{
  let seed = 7;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const branched = structuredClone(plan);
  let broken = "";
  let finished = 0;
  const learners = 300;
  for (let n = 0; n < learners && !broken; n++) {
    const target = n % 2 ? branched : big;
    const tpacks = n % 2 ? packs : bigPacks;
    const done = new Set();
    const testedOut = new Set();
    for (let steps = 0; steps < 500; steps++) {
      const now = unitStates(target, { lessonDone: (ref) => done.has(ref), testedOut });
      const open = target.units.filter((u) => now.get(u.id) === "open");
      if (!open.length) break;
      const unit = open[Math.floor(random() * open.length)];
      if (random() < 0.05) {
        testedOut.add(unit.id); // a test-out now and then
        continue;
      }
      const doneUnits = target.units.filter((u) => now.get(u.id) === "done").map((u) => u.id);
      const learned = learnedFrom(target, tpacks, doneUnits);
      // and the lessons already done in units not finished yet (this one's earlier lessons)
      for (const ref of done) {
        const [p, l] = ref.split("/");
        for (const w of tpacks[p].lessons.find((x) => x.id === l)?.words ?? []) learned.words.add(w.lemma);
      }
      for (const ref of unit.lessons) {
        if (done.has(ref)) continue;
        const [packId, lessonId] = ref.split("/");
        const lesson = tpacks[packId].lessons.find((l) => l.id === lessonId);
        for (const w of lesson.words ?? []) learned.words.add(w.lemma);
        const items = new Map(tpacks[packId].items.map((i) => [i.id, i]));
        for (const id of lesson.items ?? []) {
          for (const [, lemma] of items.get(id)?.words ?? []) {
            if (lemma && !learned.words.has(lemma)) broken = `${ref} uses ${lemma} before it was learned on route ${[...done].join(",")}`;
          }
        }
        done.add(ref);
        break; // one lesson per step, then choose again
      }
    }
    const end = unitStates(target, { lessonDone: (ref) => done.has(ref), testedOut });
    if ([...end.values()].every((s) => s === "done")) finished++;
  }
  check(`${learners} simulated learners never meet a word before it's learned`, !broken, broken);
  check("every simulated route reaches the end of the course", finished === learners, `${finished} of ${learners}`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

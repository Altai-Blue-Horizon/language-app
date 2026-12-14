// The Learn map's rules (public/js/study/course-network.js; strategy "The Learn map"): which units are open, done and
// locked, what comes next, what a placement and a test-out mark, and what a learner has learned. Then simulated learners:
// many random routes through a plan, each checked at every stop (every word a lesson or story uses is learned or taught
// by then, an optional dead end never blocks anything, and every route finishes the course).
//   node scripts/test-course-network.mjs   (exit 0 = pass)
import { checkCourse, lessonsOf, stopKind } from "../public/js/study/course-plan.js";
import { courseUnitTier, learnedFrom, nextUnit, stopKey, unitItems, unitStates, withAncestors } from "../public/js/study/course-network.js";
import { PLACES, WORDS_PER_LESSON, syntheticCourse } from "./fixtures/synthetic-course.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

// A made-up course (scripts/fixtures/synthetic-course.mjs): hello is the start; bread and sea (optional) build on it; wine
// builds on bread; fish (optional) needs wine and sea. Each unit's path: lesson 1, story, lesson 2, speaking, speed, test.
const { pack, plan } = syntheticCourse([
  { id: "hello", needs: [] },
  { id: "sea", needs: ["hello"], optional: true },
  { id: "bread", needs: ["hello"] },
  { id: "wine", needs: ["bread"] },
  { id: "fish", needs: ["wine", "sea"], optional: true },
]);
const packs = { test: pack };
const unitOf = (id) => plan.units.find((unit) => unit.id === id);
const stopsOf = (id) => unitOf(id).path.map((stop) => stopKey(unitOf(id), stop));
const all = (...ids) => ids.flatMap(stopsOf);
const states = (done = [], testedOut = []) => Object.fromEntries(unitStates(plan, { stopDone: (key) => done.includes(key), testedOut: new Set(testedOut) }));
check("the test plan passes its checks", checkCourse(plan, { places: PLACES, packs }).plan);
check("a stop's key names its kind and its content, or its unit for speed and the test", JSON.stringify(stopsOf("hello")) === JSON.stringify(["lesson:test/hello1", "story:test/hello-story", "lesson:test/hello2", "speaking:test/hello-say", "speed:hello", "test:hello"]), JSON.stringify(stopsOf("hello")));

// Open, done, locked.
check("at first only the start is open", JSON.stringify(states()) === JSON.stringify({ hello: "open", sea: "locked", bread: "locked", wine: "locked", fish: "locked" }), JSON.stringify(states()));
check("finishing the start opens everything that needs only it", JSON.stringify(states(all("hello"))) === JSON.stringify({ hello: "done", sea: "open", bread: "open", wine: "locked", fish: "locked" }), JSON.stringify(states(all("hello"))));
check("a unit isn't done with its lessons alone: the whole path opens the next places", states(["lesson:test/hello1", "lesson:test/hello2"]).hello === "open");
check("a unit isn't done before its unit test", states(all("hello").filter((key) => key !== "test:hello")).hello === "open");
check("a unit needing two stays locked while one of them isn't done", states(all("hello", "sea")).fish === "locked" && states(all("hello", "bread", "wine")).fish === "locked");
check("…and opens once both are", states(all("hello", "bread", "wine", "sea")).fish === "open");
check("a unit opens when all it needs is done", states(all("hello", "bread")).wine === "open");
check("an optional dead end left undone blocks nothing", states(all("hello", "bread", "wine")).wine === "done" && states(all("hello", "bread", "wine")).sea === "open");
check("a test-out marks a unit done at any time, even a locked one", states([], ["wine"]).wine === "done");
check("a test-out opens what needs only that unit", states([], ["hello"]).bread === "open");

// What comes next.
const statesOf = (done) => unitStates(plan, { stopDone: (key) => done.includes(key) });
check("next prefers a required unit over an optional one", nextUnit(plan, statesOf(all("hello")))?.id === "bread");
check("next offers an optional unit once the required ones are done", nextUnit(plan, statesOf(all("hello", "bread", "wine")))?.id === "sea");
check("next is nothing when all is done", nextUnit(plan, unitStates(plan, { stopDone: () => true })) === null);

// Placement and test-out.
check("a placement at a unit marks what it builds on too", JSON.stringify([...withAncestors(plan, ["wine"])].sort()) === '["bread","hello","wine"]', JSON.stringify([...withAncestors(plan, ["wine"])]));
check("a placement never marks an optional unit it doesn't name", !withAncestors(plan, ["wine"]).has("sea"));
{
  const taught = unitItems(plan, packs, "bread");
  check("a test-out puts down every word and sentence of the unit's lessons", taught.words.size === 2 * WORDS_PER_LESSON && taught.words.has("bread1w1") && taught.words.has(`bread2w${WORDS_PER_LESSON}`) && taught.sentences.length === 2 * WORDS_PER_LESSON && taught.sentences[0] === "test/bread1-s1", JSON.stringify({ w: taught.words.size, s: taught.sentences.slice(0, 2) }));
}
{
  const learned = learnedFrom(plan, packs, ["hello", "sea"]);
  check("what's learned is what the done units taught, on this learner's own route", learned.words.has("sea1w1") && !learned.words.has("bread1w1"), [...learned.words].slice(0, 5).join(","));
}

// A unit's tier: the tier 80% of its items have reached.
{
  const items = (counts) => Object.entries(counts).flatMap(([tier, n]) => Array(n).fill(Number(tier)));
  check("a unit with nothing learned is tier 0", courseUnitTier(items({ 0: 50 })) === 0 && courseUnitTier([]) === 0);
  check("45 of 50 items Gold or better: the unit is Gold", courseUnitTier(items({ 3: 40, 5: 5, 1: 5 })) === 3, String(courseUnitTier(items({ 3: 40, 5: 5, 1: 5 }))));
  check("one slipped word doesn't sink a unit", courseUnitTier(items({ 6: 49, 1: 1 })) === 6);
  check("but a fifth of its items slipping does", courseUnitTier(items({ 6: 39, 1: 11 })) === 1);
  check("exactly 80% at a tier is enough", courseUnitTier(items({ 4: 40, 2: 10 })) === 4, String(courseUnitTier(items({ 4: 40, 2: 10 }))));
}

// Simulated learners: random routes, half through the small network above, half through a chain of 16 units (32 lessons,
// 480 words), with a test-out now and then; each checked at every stop.
const big = syntheticCourse(Array.from({ length: 16 }, (_, i) => ({ id: `u${i + 1}`, needs: i ? [`u${i}`] : [] })));
check("the simulation's plan passes its checks", checkCourse(big.plan, { places: PLACES, packs: { test: big.pack } }).plan);
{
  let seed = 7;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  let broken = "";
  let finished = 0;
  const learners = 300;
  for (let n = 0; n < learners && !broken; n++) {
    const { plan: target, pack: tpack } = n % 2 ? { plan, pack } : big;
    const tpacks = { test: tpack };
    const items = new Map(tpack.items.map((i) => [i.id, i]));
    const done = new Set();
    const testedOut = new Set();
    const learned = new Set();
    for (let steps = 0; steps < 2000; steps++) {
      const now = unitStates(target, { stopDone: (key) => done.has(key), testedOut });
      const open = target.units.filter((u) => now.get(u.id) === "open");
      if (!open.length) break;
      const unit = open[Math.floor(random() * open.length)];
      if (random() < 0.03) {
        testedOut.add(unit.id); // a test-out now and then: the unit's words are put down as known
        for (const w of unitItems(target, tpacks, unit.id).words) learned.add(w);
        continue;
      }
      // What the done units taught, as the app would count it, and everything this learner met on their own stops.
      for (const w of learnedFrom(target, tpacks, target.units.filter((u) => now.get(u.id) === "done").map((u) => u.id)).words) learned.add(w);
      const stop = unit.path.find((one) => !done.has(stopKey(unit, one)));
      const kind = stopKind(stop);
      const uses = (lemmas, where) => {
        for (const lemma of lemmas) if (lemma && !learned.has(lemma)) broken ||= `${where} uses ${lemma} before it was learned`;
      };
      if (kind === "lesson") {
        const lesson = tpack.lessons.find((l) => `test/${l.id}` === stop.lesson);
        for (const w of lesson.words) learned.add(w.lemma);
        for (const id of lesson.items) uses((items.get(id).words ?? []).map(([, lemma]) => lemma), stop.lesson);
      } else if (kind === "story") {
        const story = tpack.stories.find((s) => `test/${s.id}` === stop.story);
        uses(story.lines.flatMap((line) => line.words.map(([, lemma]) => lemma)), stop.story);
      } else if (kind === "speaking") {
        const task = tpack.tasks.find((t) => `test/${t.id}` === stop.speaking);
        uses(task.model.words.map(([, lemma]) => lemma), stop.speaking);
      } else if (kind === "speed" || kind === "test") {
        uses([...lessonsOf(unit)].flatMap((ref) => tpack.lessons.find((l) => `test/${l.id}` === ref).words.map((w) => w.lemma)), `${unit.id}'s ${kind}`);
      }
      done.add(stopKey(unit, stop));
    }
    const end = unitStates(target, { stopDone: (key) => done.has(key), testedOut });
    if ([...end.values()].every((s) => s === "done")) finished++;
  }
  check(`${learners} simulated learners never meet a word before it's learned, at any stop`, !broken, broken);
  check("every simulated route reaches the end of the course", finished === learners, `${finished} of ${learners}`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

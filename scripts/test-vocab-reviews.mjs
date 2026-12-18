// The reviews and "Test me on this set" in the Vocabulary hub (public/js/vocab/reviews.js; strategy, "The first launch"): the due words in
// order, each asked from memory (typed or said), a miss repaired in the session (chosen or built, then typed), Test me planting at tier 5; then simulated learners (scripts/sim/learner.mjs)
// learning and reviewing Italian A1 day after day, checked against the strategy's sweet spot.
//   node scripts/test-vocab-reviews.mjs   (exit 0 = pass)
//   PLANT=first|order|recall|repair|choose|drop|passed|skip|shown runs it on a planted mistake (each must fail).
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeLearner } from "./sim/learner.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLANTS = {
  first: ["reviews.js", "first: firstTime && (result === \"right\" || result === \"wrong\")", "first: firstTime"],
  order: ["reviews.js", ".sort((a, b) => a[0] - b[0] ||", ".sort((a, b) => b[0] - a[0] ||"],
  recall: ["reviews.js", "makeQuestion(word.thing, RECALL, all, { n: (memories", "makeQuestion(word.thing, FIND, all, { n: (memories"],
  repair: ["reviews.js", "if (activity || (judged.result", "if (true || (judged.result"],
  choose: ["reviews.js", 'word.repair = judged.result === "right" ? 2 : 1;', "word.repair = 2;"],
  drop: ["memory.js", "tier = Math.max(1, tier - 1);", "tier = Math.max(1, tier);"],
  passed: ["memory.js", "tier = passed ? PASSED_TIER : 1;", "tier = 1;"],
  skip: ["reviews.js", "things.filter((one) => !planted(one.unit))", "things"],
  shown: ["reviews.js", 'from: "means", help: "answer" }', 'from: "means" }'],
};
let at = join(ROOT, "public");
const plant = PLANTS[process.env.PLANT ?? ""];
if (plant) {
  const dir = mkdtempSync(join(ROOT, ".planted-"));
  process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
  cpSync(at, dir, { recursive: true, filter: (path) => !/^\/(?:pictograms|themes|icons|flags)/.test(path.slice(at.length)) });
  at = dir;
  const file = join(at, "js/vocab", plant[0]);
  const text = readFileSync(file, "utf8");
  if (!text.includes(plant[1])) throw new Error(`the plant ${process.env.PLANT} no longer matches ${plant[0]}`);
  writeFileSync(file, text.replace(plant[1], plant[2]));
}
const load = (name) => import(pathToFileURL(join(at, "js", name)).href);
await load("study/path.js"); // as the app loads them
const { wordSets, realWords } = await load("vocab/sets.js");
const { confusable } = await load("vocab/questions.js");
const { learnBatch, nextBatch } = await load("vocab/learn.js");
const { wordMemories, wordMemory } = await load("vocab/memory.js");
const { DEFAULT_REVIEW, REVIEW_SIZES, dueWords, moreDue, reviewSession, testSet } = await load("vocab/reviews.js");
const { dayNumber } = await load("study/scheduler.js");
const { pictogramsOf, readPictograms } = await load("study/pictograms.js");

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const json = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const pack = json("packs/it-a1.json");
const pictures = readPictograms(json("public/pictograms/it.json"), "it");
const sets = wordSets(pack, json("library/courses/it.json"), (unit) => pictogramsOf(pictures, unit) ?? {});
const things = sets.flatMap((set) => set.things);
const byUnit = new Map(things.map((one) => [one.unit, one]));
const isWord = realWords(pack);
const DAY = 86_400_000;
const START = Date.UTC(2027, 0, 4, 9);
const dayOf = (time) => new Date(time - 5 * 3600_000).toISOString().slice(0, 10); // Bogotá
const stamp = (rows, time) => rows.map((row, i) => ({ ...row, at: time + i * 1000, day: dayOf(time + i * 1000) }));
const right = (q, thing) => (q.kind === "card" ? undefined : q.options ? thing.unit : q.kind === "build" ? q.parts : q.kind === "say" ? { heard: thing.text } : thing.text);

// A word planted on the first of `days` (typed right twice), then typed right on each of the others (days after the start): its rows.
const typedRow = (unit) => ({ concept: unit, source: "vocab", outcome: "right", test: "recall", skill: "write", activity: "vocab-type" });
const history = (unit, days) => days.flatMap((day, i) => stamp(i ? [typedRow(unit)] : [typedRow(unit), typedRow(unit)], START + day * DAY + i));

// ---------- stages, sizes ----------
check("a review: 10, 20, 50 or all, 20 unless chosen; more due is offered at the end", REVIEW_SIZES.join() === "10,20,50,Infinity" && DEFAULT_REVIEW === 20 && moreDue(Array(27), 20) === 7 && moreDue(Array(5), 20) === 0);

// ---------- what's due, in order ----------
const sample = things.slice(0, 40).filter((one) => !one.phrase).slice(0, 8);
// Planted on different days, the later ones fresher; one tier per gap long enough (0, 2: tier 2, not 3).
const plans = [[0], [0, 1], [0, 1, 3], [0, 1, 3, 7], [0, 1, 3, 7, 14], [0, 2], [5], [0, 1, 3, 7, 14, 28]];
const rows0 = sample.flatMap((thing, i) => history(thing.unit, plans[i]));
const memories0 = wordMemories(rows0);
const tiers = sample.map((thing) => memories0.get(thing.unit).tier);
check("the words' tiers from their answers", tiers.join() === "1,2,3,4,5,2,1,6", tiers.join());
const today = START + 30 * DAY;
const due = dueWords(memories0, today, dayOf(today));
const chances = due.map((unit) => memories0.get(unit).recall(today));
check(`what's due, the most likely forgotten first (${due.length} of ${sample.length})`, due.length >= 3 && chances.every((one, i) => !i || one >= chances[i - 1]) && [...memories0.values()].every((memory) => due.includes(memory.unit) === memory.dueDay <= dayNumber(today, dayOf(today))), chances.map((one) => one.toFixed(2)).join());

// ---------- a review ----------
// Plays a session; know(thing, q) says whether it's answered right. Returns the questions and the rows.
function play(session, know) {
  const log = [];
  const rows = [];
  for (let i = 0; i < 500; i++) {
    const q = session.ask();
    if (!q) break;
    const thing = byUnit.get(q.unit);
    const ok = know(thing, q, log);
    const answer = session.answer(ok ? right(q, thing) : null);
    log.push({ unit: q.unit, kind: q.kind, level: q.level, ok, result: answer.result });
    rows.push(...answer.rows);
  }
  return { log, rows };
}
{
  const dueThings = due.map((unit) => byUnit.get(unit));
  const { log } = play(reviewSession(dueThings, memories0, { now: today, pool: things, isWord, seed: "r" }), () => true);
  check("all right: each due word asked once, in order, from memory (typed)", log.map((one) => one.unit).join() === due.join() && log.every((one) => one.kind === "type"), JSON.stringify(log.slice(0, 3)));
}
{
  // Every word of the course at every tier, over several reviews: never tiles, always 4 fair choices.
  const bad = [];
  const kinds = new Set();
  for (const tier of [1, 2, 3, 5])
    for (let reviews = 0; reviews < 3; reviews++) {
      const memories = new Map(things.map((thing) => [thing.unit, { unit: thing.unit, tier, reviews, lastDay: 0 }]));
      const session = reviewSession(things, memories, { now: 0, pool: things, isWord, seed: "all" });
      for (let q = session.ask(); q; q = session.ask()) {
        const thing = byUnit.get(q.unit);
        kinds.add(`${tier}:${q.kind}`);
        if (q.kind !== "type" && q.kind !== "say") bad.push(`${q.unit} at tier ${tier}: ${q.kind} in a review`);
        session.answer(right(q, thing));
      }
    }
  check(`a review asks every word at every tier from memory, never a choice or tiles (only recall proves a tier) (${kinds.size} kinds)`, !bad.length && kinds.size >= 4, `${bad.slice(0, 4).join("; ")} ${[...kinds]}`);
  const fresh = reviewSession([things[30]], new Map([[things[30].unit, { tier: 1, reviews: 1, lastDay: 0 }]]), { now: 0, pool: things, isWord, seed: "b" }).ask();
  check("a bronze word the day after it was planted is typed: silver only by recall", fresh.kind === "type", fresh.kind);
  const turns = new Set([0, 1, 2, 3].map((reviews) => reviewSession([things[30]], new Map([[things[30].unit, { tier: 1, reviews, lastDay: 0 }]]), { now: 0, pool: things, seed: "t" }).ask().kind + "/" + reviewSession([things[30]], new Map([[things[30].unit, { tier: 1, reviews, lastDay: 0 }]]), { now: 0, pool: things, seed: "t" }).ask().from));
  check("the exercise turns from one review to the next", turns.size > 1, [...turns].join());
}
{
  // A miss on a due word: chosen or built later, then typed until typed right; its tier drops one step.
  const dueThings = due.map((unit) => byUnit.get(unit));
  const missed = [...due].sort((a, b) => memories0.get(b).tier - memories0.get(a).tier)[0];
  let misses = 0;
  const { log, rows } = play(reviewSession(dueThings, memories0, { now: today, pool: things, isWord, seed: "m" }), (thing, q) => thing.unit !== missed || q.kind !== "type" || misses++ >= 2);
  const times = log.filter((one) => one.unit === missed);
  check("a miss: the word comes back, first to choose or build, then typed until it's typed right, with other words between", times.map((one) => (one.kind === "type" ? "type" : "find")).join() === "type,find,type,find,type" && times.at(-1).ok && (log.indexOf(times[1]) - log.indexOf(times[0]) > 1 || !log.slice(log.indexOf(times[0])).some((one) => one.unit !== missed)), JSON.stringify(times));
  const before = memories0.get(missed).tier;
  const after = wordMemory(missed, [...rows0, ...stamp(rows, today)]).tier;
  check(`…and its tier drops one step (${before} → ${after}), and only one, for the session's misses`, before > 1 && after === before - 1, `${before} → ${after}`);
  // The repair after a miss had its answer shown: it proves nothing, even on the learner's next day (a miss at 3:59 am, its repair at 4:01).
  const repaired = wordMemory(missed, [...rows0, ...stamp(rows, today)].concat(rows.filter((row) => row.help === "answer").map((row) => ({ ...row, at: today + DAY, day: dayOf(today + DAY) }))));
  check("…its repairs record the answer shown, so they prove nothing, even the next day", rows.some((row) => row.help === "answer") && repaired.tier === after && repaired.dueDay === repaired.lastDay + 1 && rows.filter((row) => row.help === "answer").length === 4, `tier ${repaired.tier}, due in ${repaired.dueDay - repaired.lastDay}`);
}

{
  // Speaking in a review: not understood twice moves nothing, and the word comes again later, not spoken.
  let got = null;
  for (let seed = 0; seed < 80 && !got; seed++) {
    const words = things.slice(60, 64);
    const memories = new Map(words.map((one) => [one.unit, { unit: one.unit, tier: 6, reviews: 0, lastDay: 0 }]));
    const session = reviewSession(words, memories, { now: 0, pool: things, isWord, seed: `say${seed}`, speaking: true });
    const q = session.ask();
    if (q.kind === "say") got = { session, q };
  }
  const { session, q } = got;
  session.answer({ heard: null });
  const twice = session.answer({ heard: null });
  let again = null;
  for (let next = session.ask(); next && !again; next = session.ask()) {
    if (next.unit === q.unit) again = next;
    else session.answer(right(next, byUnit.get(next.unit)));
  }
  check("a review: said, not understood twice, moves nothing; the word comes again later, not spoken", twice.result === "unchecked" && !twice.rows.length && again && again.kind !== "say", JSON.stringify([twice, again]));
}

// ---------- Test me on this set ----------
{
  const set = sets[5].things;
  const already = set[0].unit;
  const session = testSet(set, (unit) => unit === already, { pool: things, isWord });
  let i = 0;
  const { log, rows } = play(session, () => i++ % 2 === 0);
  const memories = wordMemories(stamp([...history(already, [0]).map(({ at: _, day: __, ...row }) => row), ...rows], START));
  const passed = log.filter((one) => one.ok).map((one) => one.unit);
  const failedOnes = log.filter((one) => !one.ok).map((one) => one.unit);
  check("Test me: each word not planted yet typed once, the planted ones left out", log.length === set.length - 1 && !log.some((one) => one.unit === already) && log.every((one) => one.kind === "type"), log.map((one) => one.unit).join());
  check("…a right one is planted at tier 5, a wrong one isn't planted (it's learned as usual)", passed.every((unit) => memories.get(unit)?.tier === 5) && failedOnes.every((unit) => !memories.has(unit)), passed.map((unit) => memories.get(unit)?.tier).join());
  const slips = testSet([byUnit.get("w:caffè")], () => false, { pool: things, isWord });
  slips.ask();
  const first = slips.answer("caffe");
  const second = slips.answer("caffè");
  check("…a typing slip gets its second try, and only that answer is the word's first (the counter moves once)", first.result === "almost" && !first.first && second.result === "right" && second.first && slips.done());
}

// ---------- simulated learners, day after day ----------
{
  const DAYS = Number(process.env.DAYS ?? 60);
  const BREAK = {};
  const report = [];
  let reviewed = 0;
  let reviewedRight = 0;
  let safe = 0;
  let safeRight = 0;
  let learned = 0;
  let lastTiers = [];
  const answerOf = (learner, time) => (thing, q) => {
    if (q.kind === "card") return learner.meet(thing.unit, time), true;
    const memory = q.kind === "say" ? "speak" : q.kind === "type" || q.kind === "build" ? "write" : q.from === "sound" ? "listen" : "read";
    const how = q.options ? "choice" : q.kind === "build" ? "build" : "recall";
    return learner.answer(thing.unit, memory, time, { how, options: q.options?.length ?? 4 });
  };
  for (const seed of [1, 2, 3]) {
    const learner = makeLearner({ seed });
    let rows = [];
    for (let day = 0; day < DAYS; day++) {
      // Most days, not all: a learner who skips one day in five.
      if (learner.random() < 0.2) continue;
      let time = START + day * DAY;
      const memories = wordMemories(rows);
      // The review first: up to 20 of the due words.
      const due = dueWords(memories, time, dayOf(time));
      const take = due.slice(0, DEFAULT_REVIEW).map((unit) => byUnit.get(unit));
      if (take.length) {
        const session = reviewSession(take, memories, { now: time, day: dayOf(time), pool: things, isWord, seed: `${seed}:${day}` });
        for (let q = session.ask(); q; q = session.ask()) {
          const thing = byUnit.get(q.unit);
          time += 8000;
          const ok = answerOf(learner, time)(thing, q);
          const { rows: got, first } = session.answer(ok ? right(q, thing) : null);
          if (first) {
            const key = `${q.kind} t${memories.get(q.unit).tier}`;
            (BREAK[key] ??= [0, 0])[0]++;
            BREAK[key][1] += ok;
            reviewed++;
            reviewedRight += ok;
            if (memories.get(q.unit).tier >= 5) (safe++, (safeRight += ok));
          }
          rows.push(...stamp(got, time));
        }
      }
      // Then one new batch: new words keep coming, even with words still due.
      const planted = (unit) => memories.has(unit);
      const set = sets.find((one) => nextBatch(one.things, planted).length);
      const batch = nextBatch(set.things, planted);
      if (batch.length) {
        const session = learnBatch(batch, { pool: things, isWord, seed: `${seed}:${day}:new` });
        for (let q = session.ask(); q; q = session.ask()) {
          const thing = byUnit.get(q.unit);
          time += 8000;
          const ok = answerOf(learner, time)(thing, q);
          rows.push(...stamp(session.answer(q.kind === "card" ? undefined : ok ? right(q, thing) : null).rows, time));
        }
      }
    }
    const end = wordMemories(rows);
    if (process.env.BREAK) console.log(`seed ${seed}: due at the end ${dueWords(end, START + DAYS * DAY, dayOf(START + DAYS * DAY)).length}`);
    learned += end.size;
    lastTiers = [...end.values()].map((memory) => memory.tier);
    report.push(`seed ${seed}: ${end.size} words, tiers ${[1, 2, 3, 4, 5, 6, 7, 8].map((tier) => lastTiers.filter((one) => one === tier).length).join("/")}`);
  }
  if (process.env.BREAK) console.log(Object.entries(BREAK).sort().map(([k, [n, r]]) => `${k}: ${n} ${Math.round((100 * r) / n)}%`).join('\n'));
  const share = reviewedRight / reviewed;
  const safeShare = safeRight / safe;
  console.log(`     ${DAYS} days: ${report.join("; ")}; reviews ${Math.round(share * 100)}% right; tier 5+ when due ${Math.round(safeShare * 100)}% right (${safe})`);
  // The sweet spot (80–90%) is measured on real answers (docs/status.md). The simulated learner is a model of assumptions; on it the design as
  // decided gives about 62% since every review is typed (17 Dec 2026, night: the day-after typing of a bronze word at 41%, tier 2 and up
  // 86–95%; before, with choices at tiers 1–4, 74%). This holds that figure, so a change that makes reviews harder or too easy shows.
  check("simulated learners: reviews at 55–70% right (the model's 62%; the sweet spot itself is measured on real answers)", share >= 0.55 && share <= 0.7, share.toFixed(3));
  check("…words at tier 5 or up are still right about 90% of the time when they're due", safe > 30 && safeShare >= 0.85, `${safeShare.toFixed(3)} of ${safe}`);
  check("…tiers climb at the learner's pace: after two months, words at tier 5 and up", lastTiers.filter((tier) => tier >= 5).length >= 20, lastTiers.join());
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

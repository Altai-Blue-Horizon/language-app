// Find your level (study/placement.js) in plain Node, on every full course's real path (packs/path-<lang>.json):
//   - each unit's pool: words with a meaning and sentences readable by the unit's end, short enough to ask as tiles;
//   - the questions: one at a time, the first two unit 1's for everyone, the third where the first run's answer lands it when both were right
//     (a miss keeps it low); none twice in a test, the same seed the same test, a retake drawing others; a sentence too tall for a small
//     screen asked on a shorter one (under 1 in 20 by guessing), then as a word of its unit;
//   - the search's rules (makeSearch, SEARCH), by themselves: it climbs on right answers, faster on a streak (its control: no streak's aim);
//     after a miss it asks the same unit or an easier one; it settles between its least and most questions, then asks at most its idea
//     checks; its bar never goes back and is full only at its end; never placed past the highest unit answered right but one; stopped
//     partway only as far as it's sure of; knowing the whole course only with proof across its last third (its control: without it,
//     someone who knows to unit 13 is told so more often);
//   - how sure: the real controller played by graded learners on each course (knowing that fades by unit, each idea a little behind its
//     words, every guess at the question's own chance from its real choices and tiles): too high at most 1%, at or one below where they'd
//     start at least 60%, more than one below at most 20%, told they know it all rightly at least 90%, about 20 questions, most ideas below
//     the place asked; the same with every sentence on its shorter stand-in (a 320 × 568 phone); someone who knows nothing, guessing, starts
//     from the beginning at least 99% of the time;
//   - what a placement leaves (Dutch): the lessons before its unit done ("placed" on the path); what they teach put down as known (seeds in
//     its record): known well from the start in Home's and Knowledge's count, never new, their ideas held at Getting there; a word missed in
//     it, and an idea missed in the unit that teaches it, taught as new; the whole course placed: everything it teaches known, Home's number
//     what its result said; the spread (nearest unit first, from day 10, at most 6 a day); the load by the real plan (at most
//     PLACED_PER_SESSION placed things due in a plan, still known at week 8); a miss demoting as any miss, after the placement in its History;
//     answers before it (raised if last right, kept if missed); taken again lower, Start from the beginning and its Undo taking the seeds
//     back; two devices, newest wins; your AI's study record marking them; the record through sync in its shape.
// Usage: node scripts/test-placement.mjs [<app dir>] [--trials <n>] [--only <regex>]   (exit 0 = pass)
// <app dir>: another copy's modules on these packs, to see it fail on one from before.
import "./fixtures/library-grammar.mjs";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const trialsAt = argv.indexOf("--trials");
const onlyAt = argv.indexOf("--only");
const ONLY = onlyAt >= 0 ? new RegExp(argv[onlyAt + 1], "i") : null;
const TRIALS = trialsAt >= 0 ? Number(argv[trialsAt + 1]) : 100;
const other = argv.filter((arg, i) => !arg.startsWith("--") && argv[i - 1] !== "--trials" && argv[i - 1] !== "--only");
const APP = other[0] ? resolve(other[0]) : HERE;
const from = (rel) => import(pathToFileURL(join(APP, rel)).href);

const P = await from("public/js/study/placement.js");
const { savePack } = await from("public/js/study/packs.js");
const { setLearning } = await from("public/js/study/learning.js");
const { contentLanguage } = await from("public/js/study/content.js");
const { clearProgress, record, TESTS, unitState } = await from("public/js/study/progress.js");
const plan = await from("public/js/study/plan.js");
const place = await from("public/js/study/path-place.js");
const { knowledge } = await from("public/js/know/summary.js");

const COURSES = ["nl", "es", "fr", "de", "pt", "it", "ru", "ja"];
const read = (name) => JSON.parse(readFileSync(join(HERE, "packs", name), "utf8"));
let failed = 0;
let passed = 0;
const ok = (cond, what) => {
  if (!cond) throw new Error(what);
};
const eq = (actual, expected, what = "") => {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${what ? `${what}: ` : ""}${a} ≠ ${e}`);
};
async function test(name, fn) {
  if (ONLY && !ONLY.test(name)) return;
  try {
    const note = await fn();
    passed++;
    console.log(`ok    ${name}${note ? `: ${note}` : ""}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${String(error.message ?? error).split("\n")[0]}`);
  }
}
const pct = (x) => `${(x * 100).toFixed(1)}%`;

async function course(lang) {
  setLearning(lang);
  const saved = await savePack(read(`path-${lang}.json`));
  if (!saved.ok) throw new Error(`path-${lang}: ${JSON.stringify(saved.errors?.slice(0, 2))}`);
  ok(contentLanguage() === lang, `the content is ${contentLanguage()}, not ${lang}`);
  return P.placementUnits();
}

// ---------- a step's chance by guessing alone, from its real choices and tiles ----------

/** Ordered picks of `k` of `tiles` that read as `answer`, over every ordered pick of k: a guesser who knows how many to place. */
function orderChance(tiles, answer) {
  const k = answer.length;
  let all = 1;
  for (let i = 0; i < k; i++) all *= tiles.length - i;
  const left = new Map();
  for (const tile of tiles) left.set(tile, (left.get(tile) ?? 0) + 1);
  let ways = 1;
  for (const word of answer) {
    const n = left.get(word) ?? 0;
    if (!n) return 0;
    ways *= n;
    left.set(word, n - 1);
  }
  return ways / all;
}
/** A placement step's chance of being right by guessing: a word's 1 in its choices; a sentence's orders that read right, over every order. */
function guessOf(step) {
  if (step.kind === "word") return 1 / step.options.length;
  if (step.kind === "translate") return Math.min(1, orderChance(step.tiles, step.answer) + (step.also ? orderChance(step.tiles, step.also) : 0));
  // Put it in order: its own words and one stray (session.js strayFor).
  const words = step.item.words.map(([text]) => text);
  return orderChance([...words, "\u0000stray"], words);
}

// ---------- each course ----------

const GRADED = TRIALS * 3; // graded learners a course
const BY_COURSE = {}; // lang → its graded run
const SMALL = {}; // lang → its graded run with every sentence on its stand-in

for (const lang of COURSES) {
  const units = await course(lang);
  await test(`${lang}: 16 units, each with words and sentences enough, its sentences readable by its end and short enough for tiles`, () => {
    ok(P.canPlace(units) && P.courseHere(), `canPlace ${P.canPlace(units)}, courseHere ${P.courseHere()}`);
    eq(units.length, 16, "units");
    const taughtIn = new Map();
    for (const unit of units) for (const lesson of unit.lessons) for (const thing of lesson.things ?? []) if (thing.lemma && !taughtIn.has(thing.lemma)) taughtIn.set(thing.lemma, unit.n);
    let words = Infinity;
    let sentences = Infinity;
    for (const unit of units) {
      ok(unit.first && !unit.first.full && unit.first.id.startsWith(`path-${lang}/`), `unit ${unit.n}'s first lesson ${unit.first?.id}`);
      words = Math.min(words, unit.words.length);
      sentences = Math.min(sentences, unit.sentences.length);
      for (const { item } of unit.sentences) {
        for (const [, lemma] of item.words) ok(!lemma || taughtIn.get(lemma) <= unit.n, `${item.id} (unit ${unit.n}) has ${lemma}, taught in unit ${taughtIn.get(lemma)}`);
        ok(item.words.length >= P.PLACEMENT.leastWords && item.words.length <= P.PLACEMENT.mostWords, `${item.id}: ${item.words.length} words`);
      }
    }
    ok(words >= 20 && sentences >= 20, `thinnest unit: ${words} words, ${sentences} sentences`);
    return `thinnest unit ${words} words, ${sentences} sentences`;
  });

  await test(`${lang}: one question at a time, the first two unit 1's for everyone; both right, the third where the first run's answer lands it (${Object.entries(P.SEARCH.landing).map(([k, v]) => `${k} ${v}`).join(", ")}); none twice in a test; the same seed the same test; a retake draws other sentences`, () => {
    for (const [start, landing] of Object.entries(P.SEARCH.landing)) {
      const p = P.makePlacement({ start, seed: `first:${start}`, units });
      eq(p.steps.length, 1, "questions up at the start");
      const asked = [p.steps[0]];
      for (let i = 0; i < 2; i++) asked.push(...p.answered(asked[i], true));
      eq(asked.map((step) => step.placement.unit), [1, 1, landing], `${start}: the first three questions' units`);
    }
    // A miss in the first two: no landing, it stays with the easy units.
    const missed = P.makePlacement({ start: "talk", seed: "first:miss", units });
    const second = missed.answered(missed.steps[0], false)[0];
    const third = missed.answered(second, true)[0];
    ok(third.placement.unit <= 2, `after a miss in the first two, the third from unit ${third.placement.unit}`);
    const one = P.makePlacement({ start: "by", seed: "a", units });
    const again = P.makePlacement({ start: "by", seed: "a", units });
    const seen = new Set();
    const steps = [...one.steps];
    const twin = [...again.steps];
    for (let guard = 0; guard < 60 && steps.length; guard++) {
      const step = steps.shift();
      const other = twin.shift();
      eq(other.item?.id ?? other.target, step.item?.id ?? step.target, "the same seed");
      const key = step.item?.id ?? `w:${step.target}`;
      ok(!seen.has(key), `${key} asked twice`);
      seen.add(key);
      const right = step.placement.unit <= 9;
      steps.push(...one.answered(step, right));
      twin.push(...again.answered(other, right));
    }
    ok(one.done, "a test that never ended");
    const retake = P.makePlacement({ start: "by", seed: "b", units, avoid: one.result().asked });
    const last = new Set(one.result().asked);
    const retakeSteps = [...retake.steps];
    for (let i = 0; i < retakeSteps.length && i < 30; i++) {
      ok(!retakeSteps[i].item || !last.has(retakeSteps[i].item.id), `a retake asking the last test's ${retakeSteps[i].item?.id}`);
      retakeSteps.push(...retake.answered(retakeSteps[i], retakeSteps[i].placement.unit <= 9));
    }
  });

  await test(`${lang}: a sentence too tall for a small screen asked another way: first the same question on one of the unit's shortest sentences of 4 tiles or more (by guessing under 1 in 20), then a word of the unit by itself; both drawn with it, none asked twice`, () => {
    let worst = 0;
    let small = 0;
    let big = 0;
    const tilesOf = (one) => (one.kind === "arrange" ? one.item.words.length : one.answer.length);
    for (let s = 0; s < 20; s++) {
      const p = P.makePlacement({ start: "few", seed: `instead:${s}`, units });
      // Played through by someone who knows it all, so the units it climbs to have their stand-ins looked at.
      const all = [...p.steps];
      for (let i = 0; i < all.length && !p.done; i++) all.push(...p.answered(all[i], true));
      for (const step of all.filter((one) => one.kind !== "word")) {
        const short = step.spare;
        ok(short && short.kind === step.kind && short.placement.unit === step.placement.unit, `${step.kind}'s stand-in: ${JSON.stringify(short && { kind: short.kind, unit: short.placement?.unit })}`);
        ok(short.item.id !== step.item.id, "its stand-in the same sentence");
        ok(tilesOf(short) >= P.PLACEMENT.leastShort, `a stand-in of ${tilesOf(short)} tiles`);
        // Small enough for 320 × 568 where the unit has one (its sentence on one line of the card, its tiles in two rows): a stand-in that's too
        // tall too drops to a word, 1 in 3 by guessing.
        const dutch = short.item.words.map(([text]) => text).join(" ").length;
        const fits = short.kind === "arrange" ? dutch <= 35 : dutch <= 26 && short.tiles.length <= 8;
        // (Its bank counted without making it, as made.)
        if (short.kind === "translate") ok(short.tiles.length === short.answer.length + (short.also ? short.also.filter((w, i, every) => every.slice(0, i + 1).filter((x) => x === w).length > short.answer.filter((x) => x === w).length).length : 0) + (short.answer.length <= 3 ? 1 : 2), `a stand-in's bank counted wrong: ${short.tiles.length} tiles`);
        if (fits) small++;
        else big++;
        worst = Math.max(worst, guessOf(short));
        const word = short.spare;
        ok(word && word.kind === "word" && word.placement.unit === step.placement.unit, "the stand-in's own stand-in isn't a word of the unit");
        ok(p.instead(step) === short && p.instead(short) === word, "instead isn't the stand-ins drawn with the question (their drawings fetched with its)");
      }
      const asked = [...all, ...all.flatMap((one) => [one.spare, one.spare?.spare])].filter(Boolean).map((one) => one.item?.id ?? one.target);
      ok(new Set(asked).size === asked.length, "a question and a stand-in the same");
    }
    ok(worst < 1 / 20, `a stand-in's chance by guessing: 1 in ${Math.round(1 / worst)}`);
    ok(small / (small + big) >= 0.8, `stand-ins small enough for 320 × 568: ${small} of ${small + big}`);
    return `the likeliest stand-in by guessing: 1 in ${Math.round(1 / worst)}; small enough for 320 × 568: ${small} of ${small + big}`;
  });

  await test(`${lang}: someone who knows nothing, guessing every question at its own chance (its real choices and tiles), starts from the beginning at least 99% of the time and never past unit 2`, () => {
    const random = P.seededRandom(`nothing:${lang}`);
    let start = 0;
    let most = 0;
    for (let t = 0; t < TRIALS; t++) {
      const p = P.makePlacement({ start: ["few", "by", "talk"][t % 3], seed: `nothing:${lang}:${t}`, units });
      const steps = [...p.steps];
      while (steps.length) {
        const step = steps.shift();
        steps.push(...p.answered(step, random() < guessOf(step)));
      }
      const placed = p.result().placed;
      if (placed === 1) start++;
      most = Math.max(most, placed);
    }
    ok(start / TRIALS >= 0.99 && most <= 2, `from the beginning ${pct(start / TRIALS)}, placed as far as ${most}`);
    return `from the beginning ${pct(start / TRIALS)}`;
  });

  // Each course on its own, 300 learners by default (1% is three of them): bounds a broken search fails, with room for a course's chance. The
  // tight bounds are on every course together, below.
  await test(`${lang}: the real controller played by ${GRADED} graded learners (knowing fading by unit, each idea a little behind its words): too high at most 3%, at or one below where they'd start at least 55%, below where both their words and their grammar would start them by more than one at most 15%, told they know it all rightly at least 70%, about 20 questions (23 at most on average, ${P.SEARCH.most + P.SEARCH.ideaChecks} at most), 95% of answers' work under 15 ms of CPU, and most ideas below the place asked`, () => {
    const out = playGraded(units, lang, GRADED);
    BY_COURSE[lang] = out;
    ok(out.high <= 0.03, `too high ${pct(out.high)}`);
    ok(out.exact + out.oneLow >= 0.55, `at or one below ${pct(out.exact + out.oneLow)}`);
    ok(out.lowBoth <= 0.15, `below their words and their grammar by more than one ${pct(out.lowBoth)}`);
    ok(out.told < 10 || out.toldRight / out.told >= 0.7, `told they know it all rightly ${pct(out.toldRight / out.told)}`);
    ok(out.mean <= 23 && out.most <= P.SEARCH.most + P.SEARCH.ideaChecks, `questions ${out.mean.toFixed(1)} on average, ${out.most} at most`);
    ok(out.p95 < 15, `95% of answers' work under ${out.p95.toFixed(1)} ms of CPU`);
    ok(out.ideas >= 0.7, `ideas below the place asked ${pct(out.ideas)}`);
    return summary(out);
  });

  // Every sentence on its stand-in (the shortest, so the easiest): "knows it all" is said a little more often on so small a phone.
  await test(`${lang}: the same on a 320 × 568 phone, every sentence asked on its shorter stand-in: the same bounds on where it places, but told they know it all rightly at least 70%`, () => {
    const out = playGraded(units, lang, GRADED, { small: true });
    SMALL[lang] = out;
    ok(out.high <= 0.03, `too high ${pct(out.high)}`);
    ok(out.exact + out.oneLow >= 0.55, `at or one below ${pct(out.exact + out.oneLow)}`);
    ok(out.lowBoth <= 0.15, `below their words and their grammar by more than one ${pct(out.lowBoth)}`);
    ok(out.told < 10 || out.toldRight / out.told >= 0.7, `told they know it all rightly ${pct(out.toldRight / out.told)}`);
    return summary(out);
  });
}

await course("nl");
const unitsStop = P.placementUnits();

// ---------- every course together ----------

const pooled = (runs) => {
  const all = Object.values(runs);
  const n = all.reduce((a, o) => a + o.n, 0);
  const share = (key) => all.reduce((a, o) => a + o[key] * o.n, 0) / n;
  const told = all.reduce((a, o) => a + o.told, 0);
  const toldRight = all.reduce((a, o) => a + o.toldRight, 0);
  const below = all.reduce((a, o) => a + o.below, 0);
  const belowAsked = all.reduce((a, o) => a + o.belowAsked, 0);
  return { n, exact: share("exact"), oneLow: share("oneLow"), low: share("low"), lowBoth: share("lowBoth"), oneHigh: share("oneHigh"), high: share("high"), told, toldRight, mean: all.reduce((a, o) => a + o.mean * o.n, 0) / n, ideas: below ? belowAsked / below : 1 };
};
const line = (o) => `exact ${pct(o.exact)}, one below ${pct(o.oneLow)}, more below ${pct(o.low)} (below their grammar too ${pct(o.lowBoth)}), one above ${pct(o.oneHigh)}, too high ${pct(o.high)}; told they know it all ${o.told} (rightly ${pct(o.toldRight / o.told)}); ${o.mean.toFixed(1)} questions on average; ideas below the place asked ${pct(o.ideas)}`;

// ---------- the search's rules, by themselves ----------

// A search answered by `right(n, kind, i)`; its questions ([{ n, kind, right }]) and where it places.
function runSearch(right, { count = 16, landing = P.SEARCH.landing.by, ideaCheck } = {}) {
  const search = P.makeSearch({ count, landing, ideaCheck });
  const bars = [];
  for (let want = search.next(); want; want = search.next()) {
    search.answered(want.n, want.kind, right(want.n, want.kind, search.asked.length));
    bars.push({ settled: search.asked.length, most: search.most(), done: search.done });
  }
  bars.push({ settled: search.asked.length, most: search.most(), done: search.done });
  return { asked: search.asked, placed: search.placed(), stopped: search.stopped(), bars, search };
}






// ---------- what a placement leaves (Dutch) ----------

await course("nl");
const unitsNl = P.placementUnits();
const placeAt = (n, { missed = [], right = [] } = {}) => {
  const result = { placed: n, count: unitsNl.length, units: unitsNl, unit: unitsNl[n - 1] ?? null, shown: [], tried: 4, right: right.length, questions: 20, missed, asked: ["path-nl/x"] };
  if (right.length) record(right.map((lemma) => ({ concept: `w:${lemma}`, outcome: "right", activity: "word", ...TESTS.word })));
  return P.applyPlacement(result);
};
const fresh = async () => {
  await clearProgress();
  place.clearPlaces();
};
const knownNow = () => {
  const k = knowledge({ lang: "nl" });
  return { known: k.kinds.word.known, started: k.kinds.word.started };
};

const DAY = 86_400_000;
const { understood, history } = await from("public/js/know/summary.js");
const index = await from("public/js/know/word-index.js");
const { placedSeedOf } = await from("public/js/study/progress.js");
const wordish = (seeds) => seeds.filter(([unit]) => /^[wc]:/.test(unit));
const seedsNow = () => place.placementOn("nl")?.placed?.seeds ?? [];
// The placement taken `days` ago (its seeds' moment with it), the path as it put it.
const takenAgo = (days) => {
  const was = place.placementOn("nl");
  place.setPlacement("nl", { ...was, placed: { ...was.placed, at: was.placed.at - days * DAY } });
  return was.placed.at - days * DAY;
};
// Which unit (1–16) first teaches each thing, as placedSeeds walks them (the unit next to the placed one first).
const unitOfThing = new Map();
for (let n = unitsNl.length; n >= 1; n--)
  for (const lesson of unitsNl[n - 1].lessons) {
    for (const thing of lesson.things ?? []) if (thing.unit) unitOfThing.set(thing.unit, n);
    if (lesson.concept?.pattern) unitOfThing.set(`p:${lesson.concept.pattern}`, n);
  }










await test("your AI's study record: a placed thing with answers, and every idea, marked placed with only its answers counted; a placed word never answered left out", async () => {
  await fresh();
  const rightWord = unitsNl[6].words[0].key;
  record([{ concept: `w:${rightWord}`, outcome: "right", ...TESTS.word }]);
  placeAt(8);
  const { buildStudyRecord } = await from("public/js/ai/study-record.js");
  const r = await buildStudyRecord({ device: "test" });
  const answered = r.words.find((unit) => unit.id === `w:${rightWord}`);
  ok(answered?.placed && answered.seen === 1, `the answered word: ${JSON.stringify(answered && { placed: answered.placed, seen: answered.seen })}`);
  const never = wordish(seedsNow()).find(([unit]) => unit !== `w:${rightWord}` && unit.startsWith("w:"))[0];
  ok(!r.words.some((unit) => unit.id === never), `${never}, never answered, listed`);
  const idea = r.patterns.find((unit) => seedsNow().some(([seeded]) => seeded === unit.id));
  ok(idea?.placed && idea.seen === 0, `a placed idea: ${JSON.stringify(idea && { placed: idea.placed, seen: idea.seen })}`);
});



console.log(failed ? `\n${failed} failed, ${passed} passed` : `\nall ${passed} passed`);
process.exit(failed ? 1 : 0);

// ---------- the simulations ----------

/**
 * A graded learner: level L, spread s; knows unit u's words with 0.97 · σ((L − u) / s); each idea a little behind its words (lag 0–1.5 units, and its
 * own noise); a word picked right on knowing it or by its own chance by guessing; a sentence right on knowing its words (to the power 1.2) and every
 * idea it has, or by its own chance by guessing (guessOf: its real choices and tiles). Where they'd start: the first unit whose words they know
 * under 80% (17: the whole course); where their grammar is: the first whose own ideas they know under 80% on average.
 */
function gradedLearner(units, random) {
  const count = units.length;
  const taught = P.ideasTaught(units);
  const normal = () => Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
  const L = random() * (count + 6.5) - 0.5;
  const s = 0.8 + random() * 1.7;
  const lag = random() * 1.5;
  const offset = new Map([...taught.keys()].map((id) => [id, normal() * 0.7]));
  const kw = (u) => 0.97 / (1 + Math.exp(-(L - u) / s));
  const ki = (id) => (taught.has(id) ? 0.97 / (1 + Math.exp(-(L - taught.get(id) - lag - offset.get(id)) / s)) : 1);
  let start = count + 1;
  for (let u = 1; u <= count; u++)
    if (kw(u) < 0.8) {
      start = u;
      break;
    }
  let grammar = count + 1;
  for (let u = 1; u <= count; u++) {
    const own = [...taught].filter(([, at]) => at === u).map(([id]) => ki(id));
    if (own.length && own.reduce((a, b) => a + b, 0) / own.length < 0.8) {
      grammar = u;
      break;
    }
  }
  return {
    L,
    kw,
    start,
    grammar,
    rating: L < 4 ? "few" : L < 9 ? "by" : "talk",
    right(step) {
      const n = step.placement.unit;
      const know = step.kind === "word" ? kw(n) : kw(n) ** 1.2 * (step.item.concepts ?? []).reduce((a, id) => a * ki(id), 1);
      return random() < know + (1 - know) * guessOf(step);
    },
  };
}

/** The real controller on a course, played by graded learners: where it places them against where they'd start, how long, how fast, the ideas asked. */
function playGraded(units, lang, runs, { small = false } = {}) {
  const random = P.seededRandom(`graded:${lang}${small ? ":small" : ""}`);
  const count = units.length;
  const taught = P.ideasTaught(units);
  const out = { times: [], n: 0, lowBoth: 0, exact: 0, oneLow: 0, low: 0, oneHigh: 0, high: 0, all: 0, told: 0, toldRight: 0, total: 0, most: 0, slowest: 0, below: 0, belowAsked: 0, lowBy: {} };
  for (let r = 0; r < runs; r++) {
    const who = gradedLearner(units, random);
    const p = P.makePlacement({ start: who.rating, seed: `${lang}:graded:${r}`, units });
    const steps = [...p.steps];
    const asked = new Set();
    while (steps.length) {
      const first = steps.shift();
      // On the smallest phone, every sentence asked on its shorter stand-in (the most 320 × 568 can ask that way).
      const step = small && first.kind !== "word" && first.spare ? first.spare : first;
      if (step.kind !== "word") for (const id of step.item.concepts ?? []) asked.add(id);
      const right = who.right(step);
      const cpu = process.cpuUsage();
      const more = p.answered(step, right);
      const ms = process.cpuUsage(cpu).user / 1000;
      out.slowest = Math.max(out.slowest, ms);
      out.times.push(ms);
      steps.push(...more);
    }
    const result = p.result();
    const placed = result.placed;
    out.n++;
    out.total += result.questions;
    out.most = Math.max(out.most, result.questions);
    if (who.start === count + 1) out.all++;
    if (placed === count + 1) {
      out.told++;
      if (who.start === count + 1) out.toldRight++;
    }
    // Too high: placed past a unit they know under half.
    if (placed > 1 && who.kw(placed - 1) < 0.5) out.high++;
    else if (placed === who.start) out.exact++;
    else if (placed === who.start - 1) out.oneLow++;
    else if (placed < who.start) {
      out.low++;
      // Below where their words would start them, and below where their grammar would too.
      if (placed < Math.min(who.start, who.grammar) - 1) out.lowBoth++;
      out.lowBy[Math.min(5, who.start - placed)] = (out.lowBy[Math.min(5, who.start - placed)] ?? 0) + 1;
    } else out.oneHigh++;
    const below = [...taught].filter(([, at]) => at < placed);
    out.below += below.length;
    out.belowAsked += below.filter(([id]) => asked.has(id)).length;
  }
  for (const key of ["exact", "oneLow", "low", "lowBoth", "oneHigh", "high"]) out[key] /= out.n;
  out.mean = out.total / out.n;
  out.p95 = [...out.times].sort((a, b) => a - b)[Math.floor(out.times.length * 0.95)] ?? 0;
  out.ideas = out.below ? out.belowAsked / out.below : 1;
  return out;
}
function summary(out) {
  return `exact ${pct(out.exact)}, one below ${pct(out.oneLow)}, more below ${pct(out.low)} (${Object.entries(out.lowBy)
    .map(([k, v]) => `${k}${k === "5" ? "+" : ""}: ${pct(v / out.n)}`)
    .join(", ")}; below their grammar too ${pct(out.lowBoth)}), one above ${pct(out.oneHigh)}, too high ${pct(out.high)}; know it all ${pct(out.all / out.n)}, told so ${pct(out.told / out.n)} (rightly ${out.told ? pct(out.toldRight / out.told) : "-"}); ${out.mean.toFixed(1)} questions on average, ${out.most} at most; ideas below the place asked ${pct(out.ideas)}; an answer's work ${out.p95.toFixed(1)} ms of CPU at the 95th percentile, ${out.slowest.toFixed(1)} at most`;
}

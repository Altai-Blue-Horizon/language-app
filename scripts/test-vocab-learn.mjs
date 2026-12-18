// Learning a set in the Vocabulary hub (public/js/vocab: sets.js, questions.js, grade.js, learn.js; strategy, "The first launch"): the sets of
// our own Italian course, what a typed answer counts as, questions no right answer can fail, and simulated learners on every set.
//   node scripts/test-vocab-learn.mjs   (exit 0 = pass)
//   PLANT=harder|back|twice|gap|sound|card|leave|rest|four|same|slip|real|first|tiles|known|said|heard|metrow runs it on a planted mistake (each must fail).
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLANTS = {
  harder: ["learn.js", "word.level = Math.min(RECALL, level + 1);", "word.level = RECALL;"],
  back: ["learn.js", "word.level = Math.max(RECOGNISE, level - 1);", "word.level = level;"],
  twice: ["learn.js", "export const NEED = [2, 2, PLANT_TYPINGS];", "export const NEED = [1, 1, 1];"],
  gap: ["learn.js", "export const TYPE_GAP = 4;", "export const TYPE_GAP = 0;"],
  sound: ["learn.js", 'speaking: false, only: { kinds: ["type"], froms: ["means", "picture"] } }', 'speaking: false, only: { kinds: ["type"] } }'],
  card: ["learn.js", "if (word.misses >= CARD_AGAIN) word.card = true;", ""],
  leave: ["learn.js", "if (word.misses >= LEAVES) {", "if (false) {"],
  rest: ["learn.js", "word.from <= asked && word !== last", "true"],
  four: ["questions.js", "if (out.length === LEAST_OPTIONS - 1) return out;", "if (out.length === LEAST_OPTIONS - 2) return out;"],
  same: ["questions.js", "confusable(one, thing) || ", ""],
  slip: ["judge.js", "slip: true, ", ""],
  real: ["grade.js", "word !== want[i] && isWord(word)", "false"],
  said: ["learn.js", 'if (level === RECALL && word.right[RECALL] >= NEED[RECALL]) {', "if (word.right[level] >= NEED[level] && level >= FIND) {"],
  heard: ["judge.js", '=== "right" ? "right" : "wrong";', '!== "wrong" ? "right" : "wrong";'],
  metrow: ["learn.js", 'rows.unshift(answerRow({ unit: thing.unit }, { outcome: "met"', 'rows.slice(answerRow({ unit: thing.unit }, { outcome: "met"'],
  first: ["sets.js", ".filter(first)", ""],
  tiles: ["judge.js", 'test: "build", help: "nudge"', 'test: "recall"'],
  known: ["learn.js", 'activity: "vocab-know-this"', 'activity: "vocab-type"'],
};
let at = join(ROOT, "public/js");
let cleanUp = () => {};
const plant = PLANTS[process.env.PLANT ?? ""];
if (plant) {
  const dir = mkdtempSync(join(ROOT, ".planted-"));
  cleanUp = () => rmSync(dir, { recursive: true, force: true });
  cpSync(join(ROOT, "public"), dir, { recursive: true, filter: (path) => !/^\/public\/(?:pictograms|themes|icons|flags)/.test(path.slice(ROOT.replace(/\/$/, "").length)) });
  at = join(dir, "js");
  const file = join(at, "vocab", plant[0]);
  const text = readFileSync(file, "utf8");
  if (!text.includes(plant[1])) throw new Error(`the plant ${process.env.PLANT} no longer matches ${plant[0]}`);
  writeFileSync(file, text.replace(plant[1], plant[2]));
}
process.on("exit", () => cleanUp());
const load = (name) => import(pathToFileURL(join(at, name)).href);
await load("study/path.js"); // as the app loads them
const { wordSets, realWords } = await load("vocab/sets.js");
const { confusable, makeQuestion, wrongChoices } = await load("vocab/questions.js");
const { gradeTyped } = await load("vocab/grade.js");
const { BATCH_SIZES, DEFAULT_BATCH, TYPE_GAP, learnBatch, nextBatch } = await load("vocab/learn.js");
const { gradeOf, wordMemory } = await load("vocab/memory.js");
const { pictogramsOf, readPictograms } = await load("study/pictograms.js");

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const json = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const pack = json("packs/it-a1.json");
const course = json("library/courses/it.json");
const pictures = readPictograms(json("public/pictograms/it.json"), "it");
const sets = wordSets(pack, course, (unit) => pictogramsOf(pictures, unit) ?? {});
const things = sets.flatMap((set) => set.things);
const isWord = realWords(pack);

// ---------- the sets ----------
check(`Italian A1 as word sets, in the course's order (${sets.length} sets, ${things.length} words and phrases)`, sets[0].id === "it-a1/ciao" && sets.length > 140 && things.length > 1300, `${sets[0]?.id} ${sets.length} ${things.length}`);
check("every word is in one set only, the first that has it", new Set(things.map((one) => one.unit)).size === things.length, `${things.length - new Set(things.map((one) => one.unit)).size} twice`);
check("every word has its text and its English", things.every((one) => one.text && one.means), JSON.stringify(things.find((one) => !one.text || !one.means)));

// ---------- a typed answer ----------
const G = (typed, ...right) => gradeTyped(typed, right, isWord);
const typedCases = [
  ["casa", ["casa"], "right"], [" Casa ", ["casa"], "right"], ["la casa", ["casa", "la casa"], "right"], ["l’amico", ["amico", "l'amico"], "right"], ["Buongiorno!", ["buongiorno"], "right"],
  ["caffe", ["caffè"], "almost"], ["perche", ["perché"], "almost"], ["perche e", ["perché è"], "wrong"], ["buon giorno", ["buongiorno"], "almost"], ["buongirono", ["buongiorno"], "almost"], ["grazzie", ["grazie"], "almost"], ["per favre", ["per favore"], "almost"], ["bku", ["blu"], "almost"],
  ["e", ["è"], "wrong"], ["si", ["sì"], "wrong"], ["cosa", ["casa"], "wrong"], ["ma", ["mi"], "wrong"], ["libro", ["casa"], "wrong"], ["", ["casa"], "wrong"], ["favore", ["per favore"], "wrong"],
];
const typedWrong = typedCases.filter(([typed, right, want]) => G(typed, ...right) !== want);
check("typed: right as written, an accent or one letter off almost, another real word wrong (e for è, cosa for casa)", !typedWrong.length, typedWrong.map(([typed, right, want]) => `${typed} for ${right[0]}: ${G(typed, ...right)}, not ${want}`).join("; "));

// ---------- the questions, on every word of the course ----------
const byUnit = new Map(things.map((one) => [one.unit, one]));
const bad = [];
const kinds = new Set();
for (const thing of things)
  for (const level of [0, 1, 2])
    for (let n = 0; n < 4; n++) {
      const q = makeQuestion(thing, level, things, { n, seed: "t", speaking: true });
      kinds.add(`${q.kind} from ${q.from}`);
      if (q.options) {
        const others = q.options.filter((unit) => unit !== thing.unit).map((unit) => byUnit.get(unit));
        if (q.options.length !== 4 || others.length !== 3) bad.push(`${thing.unit}: ${q.options.length} options`);
        for (const one of others) if (confusable(one, thing)) bad.push(`${thing.unit}: ${one.unit} is right too`);
        if (q.kind === "pick-picture" && q.options.some((unit) => !byUnit.get(unit).picture)) bad.push(`${thing.unit}: an option with no picture`);
      }
      if (q.kind === "build" && (q.parts.join(q.by === "word" ? " " : "") !== thing.text || q.parts.some((part) => !q.tiles.includes(part)))) bad.push(`${thing.unit}: can't be built`);
      if (q.from === "picture" && !thing.picture) bad.push(`${thing.unit}: asked by a picture it hasn't`);
    }
check(`every word's questions: 4 options, none of the others right too, every build possible (${kinds.size} exercises)`, !bad.length && kinds.size >= 12, `${bad.slice(0, 5).join("; ")} ${[...kinds].join(", ")}`);
check("lì and là, both \"there\", are never choices beside each other", confusable(byUnit.get("w:lì"), byUnit.get("w:là")), "not confusable");
check("with too few words for 4 choices, there is no choice", wrongChoices(things[0], things.slice(0, 3), "t") === null);
check("the exercise changes from one time to the next", new Set([0, 1, 2, 3].map((n) => { const q = makeQuestion(byUnit.get("w:casa"), 0, things, { n, seed: "t" }); return q.kind + q.from; })).size > 1);

// ---------- a batch ----------
const right = (q, thing) => (q.kind === "card" ? undefined : q.options ? thing.unit : q.kind === "build" ? q.parts : q.kind === "say" ? { heard: thing.text } : thing.text);
check("a batch: 3, 5, 8 or 10 new words (5 unless chosen), the set's first that aren't planted", BATCH_SIZES.join() === "3,5,8,10" && DEFAULT_BATCH === 5 && nextBatch(sets[0].things, () => false).length === 5 && nextBatch(sets[0].things, (unit) => unit === sets[0].things[0].unit, 3)[0] === sets[0].things[1] && !nextBatch(sets[0].things, () => true).length);

// Plays a batch: know(thing, question, log) says whether it's answered right. Returns the log, the rows and whether it ended.
function play(batch, know, options = {}) {
  const session = learnBatch(batch, { pool: things, isWord, seed: batch[0].unit, ...options });
  const log = [];
  const rows = [];
  for (let i = 0; i < 600; i++) {
    const q = session.ask();
    if (!q) break;
    const thing = byUnit.get(q.unit);
    const ok = q.kind === "card" || know(thing, q, log);
    const answer = session.answer(ok ? right(q, thing) : null);
    log.push({ unit: q.unit, kind: q.kind, from: q.from, level: q.kind === "card" ? -1 : q.level, ok, planted: answer.planted, left: answer.left, filler: Boolean(q.filler) });
    rows.push(...answer.rows.map((row) => ({ ...row, at: Date.UTC(2026, 11, 18, 12) + i * 8000, day: "2026-12-18" })));
  }
  return { session, log, rows };
}
const own = (log) => log.filter((one) => !one.filler);
// Between a word's two typings: how many other questions, fillers included.
const typingGaps = (log) => [...new Set(log.map((one) => one.unit))].flatMap((unit) => {
  const at = log.flatMap((one, i) => (one.unit === unit && one.kind === "type" && !one.filler ? [i] : []));
  return at.length >= 2 ? [at[1] - at[0] - 1] : [];
});
const five = sets[3].things.slice(0, 5);
{
  const { session, log, rows } = play(five, () => true);
  const each = five.map((thing) => own(log).filter((one) => one.unit === thing.unit).map((one) => one.level).join());
  check("all right: each word its card, then recognise twice, find it twice, typed twice, and planted", session.done() && each.every((one) => one === "-1,0,0,1,1,2,2"), each.join(" | "));
  const recognise = five.map((thing) => own(log).filter((one) => one.unit === thing.unit && one.level === 0).map((one) => one.from).join());
  check("recognised once from the word, once from its sound", recognise.every((one) => one === "word,sound"), recognise.join(" | "));
  const finds = five.map((thing) => own(log).filter((one) => one.unit === thing.unit && one.level === 1).map((one) => one.kind).join());
  check("found first by choosing the Italian word, then by building it", finds.every((one) => /^pick-word,(build|pick-word)$/.test(one)) && finds.some((one) => one.endsWith("build")), finds.join(" | "));
  const typedFrom = own(log).filter((one) => one.kind === "type").map((one) => one.from);
  check("typed from its meaning or picture, never from its sound, while learning", typedFrom.length === 10 && typedFrom.every((from) => from === "means" || from === "picture"), typedFrom.join());
  const gaps = typingGaps(log);
  check("at least 4 other questions between a word's two typings", TYPE_GAP === 4 && gaps.length === 5 && gaps.every((n) => n >= 4), gaps.join());
  const crowded = own(log).filter((one, i, list) => new Set(list.slice(i).map((two) => two.unit)).size >= 3 && list.slice(Math.max(0, i - 2), i).some((two) => two.unit === one.unit));
  check("two other questions between two on one word, while at least three are open", !crowded.length, own(log).map((one) => one.unit).join(" "));
  check("every planted word is planted in its memory too (tier 1), from the rows alone", five.every((thing) => wordMemory(thing.unit, rows)?.tier === 1), five.map((thing) => wordMemory(thing.unit, rows)?.tier).join());
  const fillers = log.filter((one) => one.filler);
  check("fillers between the last typings are the batch's planted words, and their rows count nothing", fillers.every((one) => log.some((two) => two.unit === one.unit && two.planted && log.indexOf(two) < log.indexOf(one))) && rows.filter((row) => row.filler).every((row) => gradeOf(row) === null), `${fillers.length} fillers`);
  const built = play(things.slice(40, 50), () => true).rows.filter((row) => row.activity === "vocab-build");
  check("letter and word tiles count for nothing", built.length > 0 && built.every((row) => gradeOf(row) === null) && rows.every((row) => row.source === "vocab"), `${built.length} built`);
  check("a batch of 5, all right: 30 questions and 5 cards", own(log).filter((one) => one.kind !== "card").length === 30, String(own(log).length));
}
{
  // A batch of one word: its two typings still 4 questions apart, with the set's planted words between (fillers).
  const alone = play([five[0]], () => true, { fillers: five.slice(1) });
  const gaps = typingGaps(alone.log);
  check("one word alone: planted words of the set stand between its two typings", alone.session.done() && gaps[0] >= 4 && alone.log.some((one) => one.filler), `${gaps} ${alone.log.map((one) => one.unit).join(" ")}`);
}
{
  // A miss at the second typing: back to find it, one right answer there, then typed once more (the first typing is kept).
  const typings = new Map();
  let missed = null;
  const { session, log } = play(five, (thing, q) => {
    if (q.kind !== "type" || q.filler || missed) return true;
    typings.set(thing.unit, (typings.get(thing.unit) ?? 0) + 1);
    if (typings.get(thing.unit) === 2) return (missed = thing.unit), false;
    return true;
  });
  const after = own(log).slice(own(log).findIndex((one) => !one.ok) + 1).filter((one) => one.unit === missed).map((one) => one.level);
  const i = log.findIndex((one) => !one.ok);
  const next = log.findIndex((one, k) => k > i && one.unit === missed);
  check("a miss at a typing: one level back, one right answer there, then typed once more (the first typing kept), a few questions later", session.done() && after.join() === "1,2" && next - i - 1 >= 2, `${after} ${next - i - 1} between`);
}
{
  // A word missed again and again: its card again at the second miss, out of the batch at the third, first in the next batch.
  const target = five[1].unit;
  const { session, log } = play(five, (thing, q) => thing.unit !== target || q.filler);
  const mine = own(log).filter((one) => one.unit === target);
  const misses = mine.map((one, k) => (one.ok ? null : k)).filter((k) => k !== null);
  check("missed twice: its card comes again", mine[misses[1] + 1]?.kind === "card", mine.map((one) => one.kind).join());
  check("missed three times: it leaves the batch, unplanted; the others are planted", session.done() && misses.length === 3 && mine.at(-1).left && session.left().join() === target && session.progress().filter((one) => one.at === "planted").length === 4, JSON.stringify(session.progress()));
  check("a word that left comes first in the next batch", nextBatch(sets[3].things, (unit) => five.some((one) => one.unit === unit && one.unit !== target), 5, session.left())[0].unit === target);
}
{
  const session = learnBatch(five, { pool: things, isWord, seed: "k" });
  const first = session.ask();
  const check1 = session.knowThis();
  const { rows, planted } = session.answer(byUnit.get(first.unit).text);
  check("I know this: typed once, planted at tier 5", check1.kind === "type" && planted && wordMemory(first.unit, rows.map((row) => ({ ...row, at: 1.8e12, day: "2026-12-18" })))?.tier === 5, JSON.stringify(rows));
  const second = session.ask();
  session.knowThis();
  const notKnown = session.answer("no idea");
  check("I know this, but not known: its card counts as seen, and it's learned like the others, from the start", session.progress().find((one) => one.unit === second.unit).at === 0 && notKnown.rows.some((row) => row.outcome === "met"), JSON.stringify(notKnown.rows));
}
// To a word's first typed question, from its English.
function toRecall(unit) {
  for (let seed = 0; seed < 40; seed++) {
    const session = learnBatch([byUnit.get(unit)], { pool: things, isWord, seed: `r${seed}`, sound: false });
    for (let q = session.ask(); q; q = session.ask()) {
      if (q.kind === "type" && q.from === "means") return session;
      session.answer(right(q, byUnit.get(unit)));
    }
  }
  throw new Error(`no typed question for ${unit}`);
}
{
  const session = toRecall("w:caffè");
  const slip = session.answer("caffe");
  const same = session.ask();
  const fixed = session.answer("caffè");
  check("a typing slip is almost: the same question again, the slip counts nothing, right then counts as a typing", slip.result === "almost" && slip.rows.every((row) => gradeOf(row) === null) && same?.unit === "w:caffè" && fixed.result === "right" && fixed.rows.every((row) => gradeOf(row) === "good") && session.progress()[0].right[2] === 1, JSON.stringify([slip, fixed]));
  const again = toRecall("w:caffè");
  again.answer("caffe");
  check("a second slip is a miss", again.answer("caffee").result === "wrong" && !again.done());
  const other = toRecall("w:lì").answer("là");
  const form = toRecall("w:bello").answer("bella");
  check("another word (là for lì) or another form (bella for bello) is a miss, as any wrong answer", other.result === "wrong" && form.result === "wrong", JSON.stringify([other.result, form.result]));
}
{
  // Speaking: said right stands in for a find-it answer, never for a typing; not understood twice moves nothing; can't speak now takes it away.
  const toSay = (thing) => {
    for (let seed = 0; seed < 60; seed++) {
      const session = learnBatch([thing], { pool: things, isWord, seed: `say${seed}`, speaking: true });
      for (let q = session.ask(); q; q = session.ask()) {
        if (q.kind === "say") return session;
        session.answer(right(q, thing));
      }
    }
    throw new Error(`no spoken question for ${thing.unit}`);
  };
  const thing = byUnit.get("w:casa");
  const off = toSay(thing).answer({ heard: "caso" });
  check("said, understood but different (caso for casa) is a miss", off.result === "wrong", JSON.stringify(off));
  const saying = toSay(thing);
  const said = saying.answer({ heard: "casa" });
  const typedNext = saying.ask();
  check("said right is a find-it answer: it plants nothing, and the word is typed next", said.result === "right" && !said.planted && typedNext?.kind === "type" && saying.progress()[0].right[1] === 2, JSON.stringify([said, typedNext]));
  const spokenLog = play(five, () => true, { speaking: true }).log;
  check("with speaking on, saying comes only at find it, never in place of a typing", spokenLog.some((one) => one.kind === "say") && spokenLog.filter((one) => one.kind === "say").every((one) => one.level === 1) && own(spokenLog).filter((one) => one.kind === "type").length === 10, own(spokenLog).map((one) => `${one.kind}${one.level}`).join());
  const spoken = toSay(five[0]);
  const at = spoken.progress()[0].at;
  const first = spoken.answer({ heard: null });
  const second = spoken.answer({ heard: null });
  check("said, not understood: one more try, then couldn't check, which moves nothing", first.result === "again" && second.result === "unchecked" && !second.rows.length && spoken.progress()[0].at === at, JSON.stringify([first, second]));
  const later = toSay(five[0]);
  const q = later.skipSpeaking();
  check("can't speak now: the question becomes another, and no more speaking comes", q.kind !== "say" && play([five[0]], () => true, { speaking: false }).log.every((one) => one.kind !== "say"));
  check("speaking is off unless it's switched on", play(things.slice(0, 10), () => true).log.every((one) => one.kind !== "say"));
}

// ---------- simulated learners, on every set ----------
{
  const random = (seed) => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5) >>> 0) / 2 ** 32;
  const stuck = [];
  let questions = 0;
  let words = 0;
  let correct = 0;
  let close = 0;
  for (const set of sets)
    for (let from = 0; from < set.things.length; from += DEFAULT_BATCH) {
      const batch = set.things.slice(from, from + DEFAULT_BATCH);
      const roll = random(from + set.id.length * 977);
      // Someone who has seen a word more often knows it better: 85% at first, 70% typing it, and better after each time.
      // The set's words planted in its earlier batches may stand between two typings, as on the screen.
      const { session, log } = play(batch, (thing, q, before) => roll() < (q.level === 2 ? 0.7 : 0.85) + 0.05 * before.filter((one) => one.unit === thing.unit).length, { fillers: set.things.slice(0, from) });
      if (!session.done()) stuck.push(`${set.id} from ${from}`);
      const graded = own(log).filter((one) => one.kind !== "card");
      questions += graded.length;
      correct += graded.filter((one) => one.ok).length;
      words += batch.length;
      const mine = own(log);
      for (let i = 1; i < mine.length; i++) if (mine[i].unit === mine[i - 1].unit && mine.slice(i).some((one) => one.unit !== mine[i].unit) && !log.slice(log.indexOf(mine[i - 1]) + 1, log.indexOf(mine[i])).length) close++;
    }
  const share = correct / questions;
  check(`simulated learners get through every batch of the course (${words} words, ${(questions / words).toFixed(1)} questions a word, ${Math.round(share * 100)}% right)`, !stuck.length && questions / words >= 6 && questions / words < 9, `${stuck.slice(0, 3).join("; ")} ${questions / words} ${share}`);
  check("a word never comes twice in a row while others are still open", close === 0, `${close} times`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

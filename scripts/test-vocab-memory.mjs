// A word's memory in the Vocabulary hub (public/js/vocab/memory.js; strategy, "The first launch"), rule by rule, on rows made here:
// only the hub's answers count (a clean start); a word is planted by its first right typed recall; the ten tiers are proven by remembering
// across gaps of the learner's days (1, 2, 4, 7, 14, 30, 60, 120, 240) and never by answers on the same day; only recall proves tier 5
// and up; a miss lowers the tier one step (at most one a day), never below 1; help, hints, letter tiles, a choice of fewer than 4 and a typing slip's first
// try count nothing; a passed test starts a word at tier 5; it comes back on the fixed scale, the next day after a miss; the hub's numbers.
//   node scripts/test-vocab-memory.mjs   (exit 0 = pass)
//   PLANT=gap|cap|clean|help|jump|options|miss|oncea|nextday|plant|sameday|scale|typed runs it on a planted mistake in memory.js (each must fail).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dayKey } from "../public/js/know/streak.js";
import { dayNumber } from "../public/js/study/scheduler.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public/js/vocab/memory.js");
const PLANTS = {
  gap: ["TIER_GAPS.filter((gap) => days >= gap)", "TIER_GAPS.filter((gap) => days > gap)"],
  cap: ['(row.test === "recall" || next < RECALL_FROM)', "true"],
  jump: ["const next = tier + 1;", "const next = Math.max(tier + 1, provenBy(gap));"],
  typed: [' || row.skill !== "write") continue;', ") continue;"],
  clean: ["  if (row.source !== SOURCE) return null;\n", ""],
  help: ['  if (row.help && row.help !== "none") return null;\n', ""],
  options: ["(row.options ?? 0) >= LEAST_OPTIONS", "true"],
  miss: ["tier = Math.max(1, tier - 1);", "tier = Math.max(1, tier);"],
  oncea: ["if (droppedDay !== day) tier", "tier"],
  scale: ["lastDay + TIER_GAPS[Math.min(tier, TIER_GAPS.length) - 1]", "lastDay + 3"],
  nextday: ["missedDay === lastDay ? lastDay + 1", "false ? lastDay + 1"],
  plant: ['if (grade !== "good" || row.test !== "recall" || row.skill !== "write") continue;', 'if (grade !== "good") continue;'],
  sameday: ["const gap = day - lastDay;", "const gap = day - lastDay + 1;"],
};
async function load() {
  const plant = PLANTS[process.env.PLANT ?? ""];
  if (!plant) return import(pathToFileURL(FILE).href);
  const text = readFileSync(FILE, "utf8");
  if (!text.includes(plant[0])) throw new Error(`the plant ${process.env.PLANT} no longer matches memory.js`);
  const copy = join(dirname(FILE), `.planted-${process.pid}.js`);
  writeFileSync(copy, text.replace(plant[0], plant[1]));
  try {
    return await import(pathToFileURL(copy).href);
  } finally {
    rmSync(copy, { force: true });
  }
}
const { SOURCE, TIER_GAPS, gradeOf, wordMemory, wordMemories, counts } = await load();

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const DAY = 86_400_000;
const T0 = new Date(2026, 11, 15, 9).getTime(); // 9 am, the learner's day 15 Dec
const at = (days, hours = 0) => T0 + days * DAY + hours * 3_600_000;
// An answer the hub recorded (progress.js record's shape).
const row = (unit, when, fields = {}) => ({ concept: unit, at: when, day: dayKey(when), source: SOURCE, outcome: "right", test: "recall", skill: "write", help: "none", activity: "vocab-type", ...fields });
const W = "w:caffè";
const tierAfter = (rows) => wordMemory(W, rows)?.tier ?? 0;

// Only the hub's answers count.
{
  const old = { concept: W, at: at(0), day: dayKey(at(0)), outcome: "right", test: "recall", help: "none", activity: "type" };
  check("an answer from before the hub (no source) counts nothing: a clean start", wordMemory(W, [old]) === null && gradeOf(old) === null, JSON.stringify(wordMemory(W, [old])));
}

// Planting.
{
  const met = row(W, at(0), { outcome: "met", test: "self", activity: "vocab-card" });
  const picked = row(W, at(0, 0.1), { test: "pick", options: 4, activity: "vocab-picture" });
  const tiles = row(W, at(0, 0.2), { test: "build", activity: "vocab-tiles" });
  check("a card, a choice and letter tiles don't plant a word", wordMemory(W, [met, picked, tiles]) === null, JSON.stringify(wordMemory(W, [met, picked, tiles])?.tier));
  check("the first right recall plants it at tier 1", tierAfter([met, picked, tiles, row(W, at(0, 0.3))]) === 1, String(tierAfter([met, picked, tiles, row(W, at(0, 0.3))])));
}

// The ladder of gaps, recalled right each time.
{
  const days = [0];
  for (const gap of TIER_GAPS) days.push(days.at(-1) + gap);
  const rows = days.map((d) => row(W, at(d)));
  const tiers = rows.map((_, i) => tierAfter(rows.slice(0, i + 1)));
  check("remembered after 1, 2, 4, 7, 14, 30, 60, 120 and 240 days: tiers 1 to 10, one a step", JSON.stringify(tiers) === "[1,2,3,4,5,6,7,8,9,10]", JSON.stringify(tiers));
  const short = [row(W, at(0)), row(W, at(1)), row(W, at(1.9))];
  check("a gap shorter than the next tier needs proves nothing more (at tier 2, a 1-day gap: still tier 2; tier 3 needs 2 days)", tierAfter(short) === 2, String(tierAfter(short)));
}

// Same day.
{
  const rows = [row(W, at(0)), row(W, at(0, 1)), row(W, at(0, 2)), row(W, at(0, 5))];
  check("right answers the same day add no tier", tierAfter(rows) === 1, String(tierAfter(rows)));
  const late = [row(W, at(0, 15)), row(W, at(0, 18))]; // 0:00 and 3:00 the next morning: still the learner's same day (it turns at 4 am)
  check("after midnight but before 4 am is still the same day", tierAfter(late) === 1, String(tierAfter(late)));
}

// Recall proves tier 5 and up; a choice no higher than 4.
{
  const base = [row(W, at(0)), row(W, at(1)), row(W, at(3)), row(W, at(7))]; // tiers 1, 2, 3, 4
  const choice = [...base, row(W, at(14), { test: "pick", options: 4, activity: "vocab-meaning" })];
  check("a right choice after a week's gap stays at tier 4 (only recall proves 5 and up)", tierAfter(choice) === 4, String(tierAfter(choice)));
  const typed = [...base, row(W, at(14))];
  check("typed right after a week's gap: tier 5", tierAfter(typed) === 5, String(tierAfter(typed)));
}

// What counts nothing.
{
  const planted = [row(W, at(0))];
  const reviewsOf = (rows) => wordMemory(W, rows)?.reviews ?? 0;
  const three = [...planted, row(W, at(2), { test: "pick", options: 3, activity: "vocab-meaning" })];
  check("a choice of 3 counts nothing", reviewsOf(three) === 1 && tierAfter(three) === 1, `${reviewsOf(three)} reviews, tier ${tierAfter(three)}`);
  const helped = [...planted, row(W, at(2), { help: "answer" }), row(W, at(2, 1), { help: "nudge" })];
  check("an answer shown or a hint counts nothing", reviewsOf(helped) === 1 && tierAfter(helped) === 1, `${reviewsOf(helped)} reviews, tier ${tierAfter(helped)}`);
  const tiles = [...planted, row(W, at(2), { test: "build", activity: "vocab-tiles" })];
  check("letter tiles count nothing", reviewsOf(tiles) === 1 && tierAfter(tiles) === 1, `${reviewsOf(tiles)} reviews`);
  const slip = [...planted, row(W, at(2), { outcome: "wrong", slip: true }), row(W, at(2, 0.01))];
  check("a typing slip's first try counts nothing; the second, right, counts", reviewsOf(slip) === 2 && tierAfter(slip) === 2, `${reviewsOf(slip)} reviews, tier ${tierAfter(slip)}`);
  const missedSlip = [...planted, row(W, at(2), { outcome: "wrong", slip: true })];
  check("…and a slip alone is no miss", (wordMemory(W, missedSlip)?.lapses ?? -1) === 0, String(wordMemory(W, missedSlip)?.lapses));
}

// A miss.
{
  const up = [row(W, at(0)), row(W, at(1)), row(W, at(3)), row(W, at(7)), row(W, at(14))]; // tier 5
  const missed = [...up, row(W, at(21), { outcome: "wrong" })];
  check("a miss lowers the tier one step (5 → 4)", tierAfter(missed) === 4, String(tierAfter(missed)));
  const twice = [...missed, row(W, at(21, 1), { outcome: "wrong" }), row(W, at(21, 2), { outcome: "wrong" })];
  check("more misses the same day lower it no further (5 → 4), the next day's does (→ 3)", tierAfter(twice) === 4 && tierAfter([...twice, row(W, at(22), { outcome: "wrong" })]) === 3, `${tierAfter(twice)}`);
  const low = [row(W, at(0)), row(W, at(2), { outcome: "wrong" }), row(W, at(3), { outcome: "wrong" })];
  check("never below 1", tierAfter(low) === 1, String(tierAfter(low)));
  const due = (rows) => wordMemory(W, rows).dueDay - wordMemory(W, rows).lastDay;
  check("a miss brings the word back the next day", due(missed) === 1 && due(twice) === 1 && due([...missed, row(W, at(21, 3))]) === 1, `${due(missed)} ${due(twice)}`);
}

// Planted only by typing.
{
  const said = [row(W, at(0), { skill: "say", activity: "vocab-say" })];
  check("said right from memory plants nothing: only typing does", wordMemory(W, said) === null && wordMemory(W, [...said, row(W, at(0, 1))])?.tier === 1);
}

// A passed test.
{
  const passed = [row(W, at(0), { activity: "vocab-know-this" })];
  const m = wordMemory(W, passed);
  check("'I know this', typed right: the word starts at tier 5, due when tier 6 can be proven (2 weeks)", m?.tier === 5 && m.dueDay - m.lastDay === 14, JSON.stringify({ tier: m?.tier, days: m && m.dueDay - m.lastDay }));
  const failedTest = [row(W, at(0), { activity: "vocab-test-set", outcome: "wrong" })];
  check("…typed wrong: it stays to learn", wordMemory(W, failedTest) === null, JSON.stringify(wordMemory(W, failedTest)?.tier));
}

// The fixed scale: answered right on each due day, a word comes back after 1, 2, 4, 7, 14, 30, 60, 120 and 240 days.
{
  const rows = [row(W, at(0))];
  const gaps = [];
  for (let i = 0; i < 10; i++) {
    const m = wordMemory(W, rows);
    gaps.push(m.dueDay - m.lastDay);
    rows.push(row(W, at(rows.length ? (rows.at(-1).at - T0) / DAY + m.dueDay - m.lastDay : 0)));
  }
  check("right on each due day: back after 1, 2, 4, 7, 14, 30, 60, 120, 240 days, then every 240", gaps.join() === "1,2,4,7,14,30,60,120,240,240", gaps.join());
}

// The hub's numbers.
{
  const rows = [
    row("w:latte", at(0)), row("w:latte", at(1)), row("w:latte", at(3)), row("w:latte", at(7)), row("w:latte", at(14)), // tier 5
    row("w:acqua", at(10)), // tier 1
    row("c:per favore", at(13), { activity: "vocab-know-this" }), // tier 5
    row("w:pane", at(14), { outcome: "met", test: "self" }), // not planted
  ];
  const memories = wordMemories(rows);
  const n = counts(memories, dayNumber(at(14, 2), dayKey(at(14, 2))));
  check("words you can recall (tier 5+), learned (tier 1+), due today: 2, 3 and 1 (acqua, a day after it was planted)", n.recall === 2 && n.learned === 3 && n.due === 1, JSON.stringify(n));
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

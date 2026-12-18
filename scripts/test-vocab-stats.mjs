// Statistics and the hub's sizes (public/js/vocab/stats.js, settings.js; strategy, "The first launch"): the words on each tier, the
// questions answered on each of the last 14 days (answers only: not cards, not a slip's first try, not other sources), the words due on each
// of the next 7 days (everything due by now counts today), and the batch and review sizes (the strategy's choices only, its defaults when none
// is chosen). In Node: `node scripts/test-vocab-stats.mjs` (exit 0 = pass). PLANT=slip|today|size|night must fail.

process.env.TZ = "America/Bogota";
const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k) };
const PLANTS = {
  slip: ["stats.js", "|| row.slip) continue;", ") continue;"],
  today: ["stats.js", "const ahead = Math.max(0, memory.dueDay - todayN);", "const ahead = memory.dueDay - todayN;"],
  night: ["stats.js", "dayNumber(row.at, row.day ?? dayKey(row.at))", "dayNumber(row.at, dayKey(row.at + 6 * 3_600_000))"],
  size: ["settings.js", "BATCH_SIZES.includes(read().batch) ? read().batch : DEFAULT_BATCH", "read().batch ?? DEFAULT_BATCH"],
};
// A module from the app, with a planted mistake when PLANT names one (written beside it, so its imports resolve as in the app).
import { readFileSync, writeFileSync, rmSync } from "node:fs";
async function load(file) {
  const path = new URL(`../public/js/vocab/${file}`, import.meta.url);
  const plant = PLANTS[process.env.PLANT];
  if (plant?.[0] !== file) return import(path);
  const text = readFileSync(path, "utf8");
  if (!text.includes(plant[1])) throw new Error(`plant ${process.env.PLANT} no longer matches`);
  const planted = new URL(`../public/js/vocab/.planted-${file}`, import.meta.url);
  writeFileSync(planted, text.replace(plant[1], plant[2]));
  try {
    return await import(planted);
  } finally {
    rmSync(planted);
  }
}
const { answeredPerDay, duePerDay, perTier } = await load("stats.js");
const { batchSize, choose, reviewSize } = await load("settings.js");

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok || !detail ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const NOW = Date.UTC(2026, 11, 18, 17); // noon in Bogotá
const DAY = 86_400_000;
const row = (daysAgo, fields = {}) => ({ source: "vocab", outcome: "right", at: NOW - daysAgo * DAY, ...fields });
const answered = answeredPerDay([row(0), row(0, { outcome: "wrong" }), row(0, { slip: true, outcome: "wrong" }), row(0, { outcome: "met" }), row(1), row(13), row(14), row(0, { source: "lesson" })], NOW);
check("questions answered: today's right and wrong answers (not a card, a slip's first try or another source's), yesterday's, 13 days ago; not 14", answered.length === 14 && answered[13] === 2 && answered[12] === 1 && answered[0] === 1 && answered.reduce((a, b) => a + b) === 4, answered.join());
// An answer at 2 am belongs to the day before (the learner's day turns at 4 am), as it was kept with the answer.
const twoAm = Date.UTC(2026, 11, 18, 7); // 2 am in Bogotá
const late = answeredPerDay([{ source: "vocab", outcome: "right", at: twoAm, day: "2026-12-17" }], NOW);
check("an answer at 2 am counts on the day before, as kept with it", late[12] === 1 && late[13] === 0, late.join());
const memories = new Map([["a", { tier: 1, dueDay: 99 }], ["b", { tier: 2, dueDay: 100 }], ["c", { tier: 2, dueDay: 102 }], ["d", { tier: 5, dueDay: 110 }], ["e", { tier: 10, dueDay: 98 }]]);
const due = duePerDay(memories, 100);
check("due in the next 7 days: everything due by now counts today, then each day; later ones not", due.join() === "3,0,1,0,0,0,0", due.join());
check("words on each of the 10 tiers", perTier(memories).join() === "1,2,0,0,1,0,0,0,0,1", perTier(memories).join());
check("sizes before any choice: the strategy's defaults, 5 and 20", batchSize() === 5 && reviewSize() === 20);
choose({ batch: 8, review: Infinity });
check("chosen: a batch of 8, every due word", batchSize() === 8 && reviewSize() === Infinity);
let refused = 0;
for (const bad of [{ batch: 7 }, { review: 30 }]) {
  try {
    choose(bad);
  } catch {
    refused++;
  }
}
check("a size the strategy doesn't name is refused", refused === 2 && batchSize() === 8);
localStorage.setItem("lx.vocab.settings.v1", JSON.stringify({ batch: 6, review: 25 }));
check("a size kept that isn't one of the strategy's reads as the default", batchSize() === 5 && reviewSize() === 20, `${batchSize()} ${reviewSize()}`);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

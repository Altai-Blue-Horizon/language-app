// A word's memory in the Vocabulary hub (strategy, "The first launch": one memory per word, ten proven tiers, what counts).
//
// Worked out from the evidence alone, so it is never stored as the truth: every answer the hub records carries source "vocab"
// (progress.js record), and only those count here. Answers from before the hub (Lexicommons' lessons and Practice) stay stored
// but are not read: a clean start in the hub (Rafael, 15 Dec 2026).
//
// Two parts, each with one job:
//   - its tier: proven, never predicted: remembered across a gap of the learner's days since the word's last counted answer;
//   - when it comes back: on the same fixed scale, when the next tier can be proven (1 day, 2, 4, a week…), and the next day after a miss
//     (Rafael, 17 Dec 2026). FSRS (scheduler.js nextMemory) only estimates how likely it is remembered, to put the most likely forgotten first.
//
// Pure: the rows are given, so it runs in Node.

import { dayNumber, kindOf, nextMemory, recallAt } from "../study/scheduler.js";

/** The hub's mark on every answer it records (progress.js row field `source`). */
export const SOURCE = "vocab";

/** The gaps (the learner's days) a tier is proven by: tier 2 after 1 day, tier 3 after 2 … tier 10 after 8 months. Tier 1: planted. */
export const TIER_GAPS = [1, 2, 4, 7, 14, 30, 60, 120, 240];
export const TIERS = 10;
/** The words "you can recall" in the hub's numbers: tier 5 (a week) and up. */
export const RECALL_FROM = 5;
/** The level of a question that recalls the word (questions.js RECALL), which a row carries as `level`. */
const RECALL_LEVEL = 2;
/** A new word is planted by this many right typed answers from memory on one day (strategy, Learning a set: typed twice). */
export const PLANT_TYPINGS = 2;
/** A test passed ("I know this", "Test me on this set": a typed recall row with one of these activities) starts the word here. */
export const PASSED_ACTIVITIES = new Set(["vocab-know-this", "vocab-test-set"]);
export const PASSED_TIER = 5;
/** A choice (which only teaches) has at least this many options. */
export const LEAST_OPTIONS = 4;

/** The tier a remembered gap of `days` proves (1 for none: the same day proves nothing more). */
export const provenBy = (days) => 1 + TIER_GAPS.filter((gap) => days >= gap).length;

/**
 * What one answer counts as: "good", "again", or null (it counts for nothing). Only recall from memory counts (`recall`: typed or said;
 * strategy, Ten tiers: only recall proves a tier). Choices and tiles teach; a "met" row (a card), help of any kind (the answer shown), a
 * typing slip's first try and a filler between two typings count nothing (the slip's second try is its own row).
 */
export function gradeOf(row) {
  if (row.source !== SOURCE) return null;
  if (row.outcome !== "right" && row.outcome !== "wrong") return null;
  if (row.help && row.help !== "none") return null;
  if (row.slip || row.filler) return null;
  if (row.test === "recall") return row.outcome === "right" ? "good" : "again";
  return null;
}

/**
 * One word's memory from its rows (any order; others' rows are ignored), or null while it isn't planted yet.
 * { unit, tier, card, plantedAt, lastAt, lastDay, reviews, lapses, dueDay, recall(at) }; dueDay: the learner's day (scheduler.js dayNumber) it's due on.
 * Planted: by its second right typed answer from memory on one day (PLANT_TYPINGS), or by a passed test (typed once, tier 5). Before
 * that, answers teach but nothing is kept.
 */
export function wordMemory(unit, rows) {
  const kind = kindOf(unit);
  if (!kind) return null;
  const mine = rows.filter((row) => row.concept === unit && row.source === SOURCE).sort((a, b) => a.at - b.at);
  let memory = null;
  let tier = 0;
  let plantedAt = null;
  let lastDay = null;
  let reviews = 0;
  let lapses = 0;
  let missedDay = null;
  let droppedDay = null; // the day a miss last lowered the tier: at most one step a day
  const typed = new Map(); // before it's planted: right typed answers from memory, by day
  for (const row of mine) {
    const grade = gradeOf(row);
    if (!grade) continue;
    const day = dayNumber(row.at, row.day);
    if (!memory) {
      // Not planted yet: only typing it right from memory plants it, twice on one day (a passed test once); anything else waits.
      // (A typing asked at an easier level, where no fair choice could be made, isn't one of them: questions.js.)
      if (grade !== "good" || row.test !== "recall" || row.skill !== "write" || (row.level ?? RECALL_LEVEL) !== RECALL_LEVEL) continue;
      const passed = PASSED_ACTIVITIES.has(row.activity);
      typed.set(day, (typed.get(day) ?? 0) + 1);
      if (!passed && typed.get(day) < PLANT_TYPINGS) continue;
      memory = nextMemory(kind, null, row.at, "good", row.day);
      tier = passed ? PASSED_TIER : 1;
      plantedAt = row.at;
      lastDay = day;
      reviews = 1;
      continue;
    }
    const gap = day - lastDay;
    memory = nextMemory(kind, memory, row.at, grade, row.day);
    reviews++;
    if (grade === "again") {
      if (droppedDay !== day) tier = Math.max(1, tier - 1);
      droppedDay = day;
      missedDay = day;
      lapses++;
    } else {
      // Remembered across the next tier's gap: one tier up, never more.
      const next = tier + 1;
      if (next <= TIERS && provenBy(gap) >= next) tier = next;
    }
    lastDay = day;
  }
  if (!memory) return null;
  const card = memory.card;
  return {
    unit,
    tier,
    card,
    plantedAt,
    lastAt: +card.last_review,
    lastDay,
    reviews,
    lapses,
    // Missed on its last day: back the next day. Else when its next tier can be proven: tier 1 after 1 day, tier 4 after a week …
    dueDay: missedDay === lastDay ? lastDay + 1 : lastDay + TIER_GAPS[Math.min(tier, TIER_GAPS.length) - 1],
    recall: (at) => recallAt(kind, card, at),
  };
}

/** Every planted word's memory from all rows: Map unit → memory. */
export function wordMemories(rows) {
  const units = new Set(rows.filter((row) => row.source === SOURCE && kindOf(row.concept)).map((row) => row.concept));
  const out = new Map();
  for (const unit of units) {
    const memory = wordMemory(unit, rows);
    if (memory) out.set(unit, memory);
  }
  return out;
}

/** The hub's numbers: words you can recall (tier 5+), words learned (tier 1+), due today (today: the learner's day number). */
export function counts(memories, today) {
  let recall = 0;
  let learned = 0;
  let due = 0;
  for (const memory of memories.values()) {
    learned++;
    if (memory.tier >= RECALL_FROM) recall++;
    if (memory.dueDay <= today) due++;
  }
  return { recall, learned, due };
}

/** A set's tier: its weakest word's; 0 (none yet) while a word of it isn't planted (strategy, Progress; Rafael, 17 Dec 2026). */
export function setTier(units, memories) {
  let tier = Infinity;
  for (const unit of units) tier = Math.min(tier, memories.get(unit)?.tier ?? 0);
  return Number.isFinite(tier) ? tier : 0;
}

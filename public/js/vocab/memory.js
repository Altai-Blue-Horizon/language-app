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
/** The first tier only recall (typed or said from memory) can prove (strategy: stages 1–2 recognise, 3–4 find it, 5+ recall). */
export const RECALL_FROM = 5;
/** A test passed ("I know this", "Test me on this set": a recall row with one of these activities) starts the word here, with a week's stability. */
export const PASSED_ACTIVITIES = new Set(["vocab-know-this", "vocab-test-set"]);
export const PASSED_TIER = 5;
export const PASSED_STABILITY = 7;
/** A choice counts only with at least this many options. */
export const LEAST_OPTIONS = 4;

/** The tier a remembered gap of `days` proves (1 for none: the same day proves nothing more). */
export const provenBy = (days) => 1 + TIER_GAPS.filter((gap) => days >= gap).length;

/**
 * What one answer counts as: "good", "again", or null (it counts for nothing). From memory only: a choice of at least 4 (`pick`) or
 * recall (`recall`); a "met" row (a card), help of any kind (tiles: `build`; a hint or the answer shown), a smaller choice and a typing
 * slip's first try count nothing (the slip's second try is its own row).
 */
export function gradeOf(row) {
  if (row.source !== SOURCE) return null;
  if (row.outcome !== "right" && row.outcome !== "wrong") return null;
  if (row.help && row.help !== "none") return null;
  if (row.slip) return null;
  if (row.test === "recall") return row.outcome === "right" ? "good" : "again";
  if (row.test === "pick") return (row.options ?? 0) >= LEAST_OPTIONS ? (row.outcome === "right" ? "good" : "again") : null;
  return null;
}

/**
 * One word's memory from its rows (any order; others' rows are ignored), or null while it isn't planted yet.
 * { unit, tier, card, plantedAt, lastAt, lastDay, reviews, lapses, dueDay, recall(at) }; dueDay: the learner's day (scheduler.js dayNumber) it's due on.
 * Planted: the first right recall (typed or said from memory) or a passed test. Before that, answers teach but nothing is kept.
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
  for (const row of mine) {
    const grade = gradeOf(row);
    if (!grade) continue;
    const day = dayNumber(row.at, row.day);
    if (!memory) {
      // Not planted yet: only a right recall or a passed test plants it; anything else waits.
      if (grade !== "good" || row.test !== "recall") continue;
      memory = nextMemory(kind, null, row.at, "good", row.day);
      if (PASSED_ACTIVITIES.has(row.activity)) {
        memory = { ...memory, card: { ...memory.card, stability: Math.max(memory.card.stability, PASSED_STABILITY) } };
        tier = PASSED_TIER;
      } else tier = 1;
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
      // Remembered across the gap: the tier it proves, up to the last before recall when the answer wasn't recall.
      const proven = row.test === "recall" ? provenBy(gap) : Math.min(provenBy(gap), RECALL_FROM - 1);
      tier = Math.max(tier, Math.min(TIERS, proven));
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

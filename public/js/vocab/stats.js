// Statistics' numbers (strategy, "The first launch"; vocab/stats-page.js draws them): worked out from the evidence and the word memories each
// time, never stored. Pure, so it runs in Node.

import { dayKey } from "../know/streak.js";
import { dayNumber } from "../study/scheduler.js";
import { SOURCE, TIERS } from "./memory.js";

/** The days of answers shown, and the days of reviews ahead. */
export const LAST_DAYS = 14;
export const AHEAD = 7;

/** The questions answered on each of the last `days` days (the oldest first): the hub's rows that were answers, a slip's first try left out. */
export function answeredPerDay(rows, now, days = LAST_DAYS) {
  const todayN = dayNumber(now, dayKey(now));
  const counts = new Array(days).fill(0);
  for (const row of rows) {
    if (row.source !== SOURCE || (row.outcome !== "right" && row.outcome !== "wrong") || row.slip) continue;
    // The day it was answered on, as the answer keeps it (memory.js reads it the same way).
    const back = todayN - dayNumber(row.at, row.day ?? dayKey(row.at));
    if (back >= 0 && back < days) counts[days - 1 - back]++;
  }
  return counts;
}

/** The words due on each of the next `days` days, today first (today: everything due by now). */
export function duePerDay(memories, todayN, days = AHEAD) {
  const counts = new Array(days).fill(0);
  for (const memory of memories.values()) {
    const ahead = Math.max(0, memory.dueDay - todayN);
    if (ahead < days) counts[ahead]++;
  }
  return counts;
}

/** The words on each tier, 1 to 10. */
export function perTier(memories) {
  const counts = new Array(TIERS).fill(0);
  for (const memory of memories.values()) counts[memory.tier - 1]++;
  return counts;
}

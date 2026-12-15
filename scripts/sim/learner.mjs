// A simulated learner whose answers come from what it really remembers (strategy: "Learning logic is tested with simulated
// learners"; audit "How the app teaches today", problem 8). It is a test tool only: nothing in the app reads it.
//
// Every word or phrase has four hidden memories, as the strategy has them: read, listen, write, speak. Each is a stability S (days)
// and the time it was last used. Its chance of recall after t days is exponential, R = 0.9^(t/S): S is the days until it falls to
// 90%, as in the app's scheduler, but the curve is a different family from FSRS's (a power curve), so the app is not tested against a
// copy of itself.
//
// The numbers below are assumptions, not measurements. They are set so that the learner behaves like the research describes, and the
// checks in scripts/test-sim-learner.mjs hold each behaviour:
//   - forgetting: a memory left alone falls below 90% after S days;
//   - retrieval: a right answer from memory grows S more than a right choice, and more the closer R was to forgetting (spacing);
//     a repeat the same day still adds a little (Nakata 2017), far less than a spaced one;
//   - guessing: a choice of k can be right by luck, 1/k of the time;
//   - help: tiles put part of the answer in front of the learner;
//   - a miss: S falls, and the answer then shown teaches a little;
//   - transfer: producing a word helps recognising it more than the other way round (Webb 2005, 2008).

export const MEMORIES = ["read", "listen", "write", "speak"];

const DAY = 86_400_000;

// The model's settings. A test may pass changed ones (its planted mistakes); a run never does.
export const SETTINGS = {
  // How each kind of question meets a memory: "choice" (k options), "build" (tiles: part of the answer shown), "recall" (from memory).
  growth: { recall: 1, build: 0.45, choice: 0.3 },
  // A right answer at R multiplies S by 1 + growth × spacing × (1 − R): about ×3.5 for recall at R = 0.9, ×1.25 at R = 0.99.
  spacing: 25,
  byRecall: true, // whether that growth depends on how close to forgetting it was (the spacing effect)
  guessing: true, // whether a choice can be right by luck
  buildHelp: 0.4, // tiles: of what the learner doesn't recall, this share is still got right from the tiles
  missKeep: 0.4, // a miss keeps this share of S ...
  floor: 0.2, // ... and never less than this (days): the answer shown teaches a little
  // What training one memory does to the others, as a share of its growth.
  transfer: {
    write: { read: 0.5, speak: 0.5, listen: 0.2 },
    speak: { listen: 0.5, write: 0.4, read: 0.3 },
    read: { listen: 0.3, write: 0.15, speak: 0.1 },
    listen: { read: 0.3, speak: 0.15, write: 0.1 },
  },
  // A first meeting (an introduction card): the stability each memory starts with, in days, times the word's own ease.
  first: { read: 0.5, listen: 0.35, write: 0.15, speak: 0.15 },
};

/**
 * A learner. seed makes its luck and its words' ease the same on every run. ease: how easily words stick for this learner, multiplying
 * every word's own ease (1 an average learner; about 1.4 a strong one, 0.7 one who struggles).
 */
export function makeLearner({ seed = 1, settings = SETTINGS, ease: learnerEase = 1 } = {}) {
  const { growth: GROWTH, spacing: SPACING, byRecall, guessing, buildHelp: BUILD_HELP, missKeep: MISS_KEEP, floor: FLOOR, transfer: TRANSFER, first: FIRST } = settings;
  let state = seed >>> 0 || 1;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const words = new Map(); // unit → { ease, mem: { read: {S, at}, … } }
  const word = (unit) => {
    if (!words.has(unit)) {
      // A word's own ease, about 0.6 to 1.6: some words stick, some don't.
      const ease = Math.exp((random() - 0.5) * 1) * learnerEase;
      words.set(unit, { ease, mem: {} });
    }
    return words.get(unit);
  };

  /** The chance (0–1) it recalls this memory of this unit at time at; 0 when never met. */
  function recall(unit, memory, at) {
    const m = words.get(unit)?.mem[memory];
    if (!m) return 0;
    const days = Math.max(0, (at - m.at) / DAY);
    return 0.9 ** (days / m.S);
  }

  /** The chance it answers right: recall from memory, a choice of k, or tiles. */
  function chance(unit, memory, at, { how = "recall", options = 4 } = {}) {
    const r = recall(unit, memory, at);
    if (how === "choice") return guessing ? r + (1 - r) / Math.max(2, options) : r;
    if (how === "build") return r + (1 - r) * BUILD_HELP;
    return r;
  }

  function grow(unit, memory, at, growth) {
    const w = word(unit);
    const m = w.mem[memory];
    if (!m) {
      w.mem[memory] = { S: FIRST[memory] * w.ease * Math.max(0.3, growth), at };
      return;
    }
    const r = recall(unit, memory, at);
    m.S *= 1 + growth * SPACING * (byRecall ? 1 - r : 0.1) * w.ease;
    m.at = at;
  }

  /** It meets a unit (its introduction card): each memory starts small. */
  function meet(unit, at) {
    const w = word(unit);
    for (const memory of MEMORIES) if (!w.mem[memory]) w.mem[memory] = { S: FIRST[memory] * w.ease, at };
  }

  /**
   * It answers one question on one unit: returns true when right, and learns from it (the right answer is shown either way).
   * memory: what the question asks; how: "recall" | "build" | "choice"; options: a choice's number of options.
   */
  function answer(unit, memory, at, { how = "recall", options = 4 } = {}) {
    const right = random() < chance(unit, memory, at, { how, options });
    learn(unit, memory, at, right, { how });
    return right;
  }

  /** What a question does to its memories, once its result is known. */
  function learn(unit, memory, at, right, { how = "recall" } = {}) {
    const w = word(unit);
    if (!w.mem[memory]) meet(unit, at);
    const growth = GROWTH[how] ?? GROWTH.recall;
    if (right) {
      const before = { ...w.mem };
      grow(unit, memory, at, growth);
      for (const [other, share] of Object.entries(TRANSFER[memory] ?? {})) {
        if (!before[other]) continue;
        grow(unit, other, at, growth * share);
      }
    } else {
      const m = w.mem[memory];
      m.S = Math.max(FLOOR * w.ease, m.S * MISS_KEEP);
      m.at = at;
    }
  }

  /** Every unit it has met, with its four recall chances at time at. */
  function snapshot(at) {
    return [...words.keys()].map((unit) => ({ unit, ...Object.fromEntries(MEMORIES.map((memory) => [memory, recall(unit, memory, at)])) }));
  }

  return { recall, chance, meet, answer, learn, snapshot, random, met: (unit) => words.has(unit) };
}

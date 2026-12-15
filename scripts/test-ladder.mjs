// The learning rules a session is planned by, one by one (public/js/study/ladder.js; strategy, Practice and timing, Rafael 14 Dec 2026):
// the exercise follows the memory's tier, never a harder one than its tier wants; help first for writing and speaking never answered; a
// whole sentence only when every word is Gold or more; what reads in a sentence; a new thing's four meetings, spread; due memories by
// urgency; a lesson's earlier units at most a third.
//   node scripts/test-ladder.mjs   (exit 0 = pass)
//   PLANT=harder   a ladder that offers a harder exercise when its own can't be had (must fail)
//   PLANT=whole    whole sentences allowed with a Silver word in them (must fail)
//   PLANT=bunch    a new thing's meetings back to back (must fail)
import * as rules from "../public/js/study/ladder.js";

const plant = process.env.PLANT;
const exerciseLadder = plant === "harder" ? (memory, tier, options) => [...rules.exerciseLadder(memory, tier, options), ...rules.LADDER[memory][2]] : rules.exerciseLadder;
const wholeSentenceFits = plant === "whole" ? (tiers) => tiers.length > 0 && tiers.every((tier) => tier >= 2) : rules.wholeSentenceFits;
const interleave = plant === "bunch" ? (reviews, news) => [...news.flat().map(({ step }) => step), ...reviews] : rules.interleave;

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const names = (list) => list.map(([kind, mode]) => (mode ? `${kind}:${mode}` : kind)).join(" ");

// The ladder, memory by memory (strategy table).
check("reading: a choice of 4 at Bronze and Silver", names(exerciseLadder("read", 2)) === "see", names(exerciseLadder("read", 2)));
check("reading: its English from tiles at Gold, the choice after", names(exerciseLadder("read", 3)) === "translate see", names(exerciseLadder("read", 3)));
check("reading: what it means in a sentence from Platinum, then easier", names(exerciseLadder("read", 5)) === "meaning translate see", names(exerciseLadder("read", 5)));
check("hearing: picked, then ordered, then written", names(exerciseLadder("hear", 1)) === "listen:meaning" && names(exerciseLadder("hear", 3)) === "listen:order listen:meaning" && names(exerciseLadder("hear", 4)) === "listen:type listen:order listen:meaning", [1, 3, 4].map((t) => names(exerciseLadder("hear", t))).join(" | "));
check("writing: the gap, then the word, then the sentence", names(exerciseLadder("write", 2)) === "type-gap" && names(exerciseLadder("write", 3)) === "type-word type-gap" && names(exerciseLadder("write", 6)) === "type type-word type-gap", [2, 3, 6].map((t) => names(exerciseLadder("write", t))).join(" | "));
check("saying: the word, then the whole sentence from Platinum", names(exerciseLadder("say", 2)) === "say-word" && names(exerciseLadder("say", 4)) === "say:english say-word", [2, 4].map((t) => names(exerciseLadder("say", t))).join(" | "));
check("writing never answered: tiles from English first (help), then the gap", names(exerciseLadder("write", 0, { started: false })) === "arrange:english type-gap", names(exerciseLadder("write", 0, { started: false })));
check("saying never answered: repeating the recording first (help), then the word", names(exerciseLadder("say", 0, { started: false })) === "repeat-word say-word", names(exerciseLadder("say", 0, { started: false })));
const harder = ["read", "hear", "write", "say"].flatMap((memory) => [1, 2, 3, 4, 5, 6, 7, 8].map((tier) => {
  const list = exerciseLadder(memory, tier);
  // Each exercise's step (the lowest that has it); the first must be the tier's own, and none above it.
  const own = rules.LADDER[memory][rules.stepOf(tier)].map((one) => names([one]));
  const steps = list.map((exercise) => rules.LADDER[memory].findIndex((step) => step.some((one) => names([one]) === names([exercise]))));
  return !own.includes(names([list[0]])) || steps.some((step) => step > rules.stepOf(tier)) ? `${memory} ${tier}: ${names(list)}` : null;
})).filter(Boolean);
check("never a harder exercise than the tier wants, at any tier", !harder.length, harder.join("; "));

// Whole sentences: every word Gold or more in that memory.
check("a whole sentence when every word is Gold or more", wholeSentenceFits([3, 4, 7]));
check("not with one word below Gold", !wholeSentenceFits([5, 2, 6]));
check("not on nothing", !wholeSentenceFits([]));
check("whole-sentence exercises named", rules.isWholeSentence(["type"]) && rules.isWholeSentence(["say", "english"]) && rules.isWholeSentence(["listen", "type"]) && !rules.isWholeSentence(["type-word"]));

// What reads in a sentence: reading Silver or more.
check("a word reads at Silver", rules.readsWord(2) && !rules.readsWord(1) && !rules.readsWord(0));

// A new thing's first session: card, choice, tiles, gap; one new thing for every four questions.
check("four meetings: card, choice of 4, tiles from English, the gap", rules.NEW_MEETINGS.map((m) => names([m.exercise])).join(" ") === "intro see arrange:english type-gap");
check("three of them are questions", rules.QUESTIONS_A_NEW_THING === 3, String(rules.QUESTIONS_A_NEW_THING));

// Interleaving: every step kept, each new thing's meetings in order and spread when there are reviews to put between them.
{
  const reviews = Array.from({ length: 10 }, (_, i) => ({ kind: "review", n: i }));
  const news = [0, 1].map((k) => rules.NEW_MEETINGS.map(({ exercise, after }) => ({ step: { kind: exercise[0], thing: k }, after })));
  const out = interleave(reviews, news);
  check("every step kept", out.length === reviews.length + 8, String(out.length));
  const inOrder = [0, 1].every((k) => out.filter((step) => step.thing === k).map((step) => step.kind).join(" ") === "intro see arrange type-gap");
  check("each new thing's meetings in their order", inOrder);
  const gaps = [0, 1].map((k) => {
    const at = out.map((step, i) => (step.thing === k ? i : -1)).filter((i) => i >= 0);
    return [at[2] - at[1], at[3] - at[2]];
  });
  check("tiles and the gap come a few questions after the meeting before (spread, not back to back)", gaps.every(([a, b]) => a >= 3 && b >= 3), JSON.stringify(gaps));
  check("the card comes right before its first question", [0, 1].every((k) => out[out.findIndex((step) => step.thing === k && step.kind === "intro") + 1].kind === "see"));
  const short = interleave([], news.slice(0, 1));
  check("with no reviews to spread them, the meetings still come, in order", short.map((step) => step.kind).join(" ") === "intro see arrange type-gap", short.map((step) => step.kind).join(" "));
}

// Due memories by urgency; earlier units at most a third.
{
  const sorted = rules.byUrgency([{ unit: "a", memory: "write", recall: 0.7 }, { unit: "b", memory: "read", recall: 0.85 }, { unit: "c", memory: "read", recall: 0.7 }]);
  check("the lowest recall first, reading before writing when equal", sorted.map((one) => one.unit).join("") === "cab", sorted.map((one) => one.unit).join(""));
  check("a third of a lesson for earlier units", rules.earlierUnitsShare(15) === 5 && rules.earlierUnitsShare(25) === 8 && rules.earlierUnitsShare(40) === 13);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

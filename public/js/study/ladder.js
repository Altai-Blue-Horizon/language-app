// The learning rules a session is planned by (strategy, Practice and timing, decided with Rafael on 14 Dec 2026), as plain data and small
// functions with no state, so each rule is tested on its own (scripts/test-ladder.mjs). plan.js puts sessions together with them.
//
//   - The exercise follows the tier of the memory being trained (exerciseLadder): the exercises a memory is asked with, the one its tier
//     wants first and then the easier ones of the same memory, never a harder one. Before a writing or speaking memory has been answered
//     once, its help (tiles from English; repeating the recording) comes first: it teaches and counts nothing.
//   - A whole sentence is asked only when every word in it is at least Gold in that memory (wholeSentenceFits).
//   - A new thing's first session (NEW_MEETINGS): its introduction card, a choice of 4 (reading), tiles from English (help for writing), then
//     typing it into a gap (the first writing answer that counts), spread through the session.
//   - What fills a session (fill): this session's mistakes come back on their own (session.js); due memories, the lowest recall first;
//     in a lesson its new things; then room left. A lesson reviews due memories from earlier units, up to a third of its questions.
//   - What counts as known for a sentence (readsWord): its reading memory has had a right answer and is Silver or higher.

/** The memories (scheduler.js SKILLS), in the order a session prefers when two are equally urgent. */
export const MEMORIES = ["read", "hear", "write", "say"];

/** The tier at which each step of the ladder starts: Bronze–Silver (1–2), Gold (3), Platinum and up (4–8). */
export const STEP_TIERS = [1, 3, 4];
/** A ladder's step for a memory's tier (0, 1 or 2); a memory never answered is on the first step. */
export const stepOf = (tier) => (tier >= STEP_TIERS[2] ? 2 : tier >= STEP_TIERS[1] ? 1 : 0);

/**
 * Each memory's exercises, step by step (strategy table): an exercise is [kind, mode]. Reading: a choice of 4 (a word with its picture or
 * English) · its English built from tiles · what it means in a sentence. Hearing: what was heard, picked · put in order · typed. Writing: its
 * gap typed · the word typed from its English · the whole sentence typed. Saying: the word said · (in a short phrase: no such exercise yet,
 * so the word said) · the whole sentence said.
 */
export const LADDER = {
  read: [[["see"]], [["translate"]], [["meaning"]]],
  hear: [[["listen", "meaning"]], [["listen", "order"]], [["listen", "type"]]],
  write: [[["type-gap"]], [["type-word"]], [["type"]]],
  say: [[["say-word"]], [["say-word"]], [["say", "english"]]],
};
/** The help a writing or speaking memory gets before it's first answered: shown the answer, it teaches and counts nothing. */
export const HELP_FIRST = { write: [["arrange", "english"]], say: [["repeat-word"]] };
/** Exercises on a whole sentence: asked only when every word in it is at least Gold in their memory. */
export const WHOLE_SENTENCE = new Set(["type", "say:english", "listen:type"]);
/** The tier every word of a whole sentence must have in the memory asked (Gold). */
export const WHOLE_SENTENCE_TIER = 3;

const key = ([kind, mode]) => (mode ? `${kind}:${mode}` : kind);

/**
 * The exercises to try for a memory at a tier, in order: the one its tier wants first, then the easier ones (never a harder one); help
 * first for a writing or speaking memory never answered. started: whether the memory has been answered (it has a strength).
 */
export function exerciseLadder(memory, tier, { started = true } = {}) {
  const steps = LADDER[memory];
  if (!steps) return [];
  const step = started ? stepOf(tier) : 0;
  const out = [];
  if (!started && HELP_FIRST[memory]) out.push(...HELP_FIRST[memory]);
  for (let s = step; s >= 0; s--) for (const exercise of steps[s]) if (!out.some((one) => key(one) === key(exercise))) out.push(exercise);
  return out;
}

/** Whether an exercise asks a whole sentence (the Gold rule applies). */
export const isWholeSentence = (exercise) => WHOLE_SENTENCE.has(key(exercise));

/** Whether a whole sentence may be asked in a memory: every word in it is at least Gold there. tiers: the words' tiers in that memory. */
export const wholeSentenceFits = (tiers) => tiers.length > 0 && tiers.every((tier) => tier >= WHOLE_SENTENCE_TIER);

/** Whether a word may stand in a sentence for reading or listening: its reading memory has had a right answer and is Silver or higher. */
export const readsWord = (readTier) => readTier >= 2;

/**
 * A new thing's first session, in order: its introduction card (no question), a choice of 4 (reading), tiles from English (help for
 * writing, counting nothing) and typing it into a gap (its first writing answer that counts). after: questions that come between a
 * meeting and the one before it, so the meetings spread through the session rather than come back to back.
 */
export const NEW_MEETINGS = [
  { exercise: ["intro"], after: 0 },
  { exercise: ["see"], after: 0 },
  { exercise: ["arrange", "english"], after: 3 },
  { exercise: ["type-gap"], after: 3 },
];
/** Questions a new thing's first session takes (its card is no question): the session-size rule brings one new thing for every four. */
export const QUESTIONS_A_NEW_THING = NEW_MEETINGS.filter((one) => one.exercise[0] !== "intro").length;

/** The most of a lesson session's questions that go to due memories from earlier units (a third). */
export const earlierUnitsShare = (count) => Math.floor(count / 3);

/**
 * The order a session's due memories are asked in: the lowest recall first (the closest to being forgotten), then the order MEMORIES
 * gives. Each { unit, memory, recall }.
 */
export const byUrgency = (list) => [...list].sort((a, b) => a.recall - b.recall || MEMORIES.indexOf(a.memory) - MEMORIES.indexOf(b.memory));

/**
 * Puts a session's questions in order. Each new thing's meetings get places: the k-th thing starts at question 2k, and each later meeting
 * comes `after` questions after the one before it; reviews fill the places between. When the reviews run out, the meetings close up.
 * reviews: steps; news: per new thing, its meetings in order, each { step, after }. Cards (an introduction, an idea) are no questions.
 */
export function interleave(reviews, news) {
  const isCard = (step) => step.kind === "intro" || step.kind === "meet";
  const events = [];
  news.forEach((meetings, k) => {
    let at = 2 * k;
    meetings.forEach(({ step, after = 0 }, i) => {
      if (i > 0 && !isCard(meetings[i - 1].step)) at += 1 + after;
      events.push({ at, k, i, step });
    });
  });
  events.sort((a, b) => a.at - b.at || a.k - b.k || a.i - b.i);
  const out = [];
  let slot = 0;
  let r = 0;
  while (events.length || r < reviews.length) {
    if (events.length && (events[0].at <= slot || r >= reviews.length)) {
      const { step } = events.shift();
      out.push(step);
      if (!isCard(step)) slot++;
    } else {
      out.push(reviews[r++]);
      slot++;
    }
  }
  return out;
}

/**
 * Nothing is asked before it's been introduced (strategy, Items first): a step that uses a thing whose introduction card comes later in the
 * session waits until right after that card. steps: in order; usesOf(step): the units it shows (a word's own step, or a sentence's words).
 */
export function introducedFirst(steps, usesOf) {
  const coming = new Set(steps.filter((step) => step.kind === "intro").map((step) => step.unit));
  const out = [];
  let waiting = [];
  const waits = (step) => usesOf(step).some((unit) => coming.has(unit));
  for (const step of steps) {
    if (step.kind !== "intro") {
      if (waits(step)) waiting.push(step);
      else out.push(step);
      continue;
    }
    out.push(step);
    coming.delete(step.unit);
    const ready = waiting.filter((one) => !waits(one));
    waiting = waiting.filter(waits);
    out.push(...ready);
  }
  return [...out, ...waiting];
}

/**
 * Exercises whose answer counts for every word of the sentence in the memory asked (session.js records an outcome per word): one of them,
 * asked for one word, is the review of the other due words in it too (Rafael, 15 Dec 2026). A gap or a choice counts for its word only.
 */
export const REVIEWS_EVERY_WORD = new Set(["translate", "listen:meaning", "listen:order", "listen:type", "type", "say:english"]);
export const reviewsEveryWord = (step) => REVIEWS_EVERY_WORD.has(step.mode ? `${step.kind}:${step.mode}` : step.kind);

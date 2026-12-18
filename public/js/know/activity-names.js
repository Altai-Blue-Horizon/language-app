// What a word's History (know/concept.js) calls each thing a session records an answer under: the kinds progress.js TESTS lists, the
// reader (a talk with your AI is parked with it: parked/ai). A game is called by its own name in study/plan.js GAMES, the one Study shows, so a game added there is
// named here at once; only what isn't a game of its own is named below. scripts/test-activity-names.mjs fails on an activity left without
// a name. No DOM: Node's tests import it.

import { GAMES } from "../study/plan.js";

// Recorded under an id of their own, but a game's answers all the same: Listening's three ways, and Type it's id from before.
const AS_GAME = { "listen-type": "listen", "listen-meaning": "listen", "listen-order": "listen", write: "type" };

// The rest, in the words the app uses for them where they happen.
const OWN = {
  card: "Study card",
  // Put it in order with English tiles (a sentence built in English from what you hear).
  "arrange-english": "English tiles",
  "type-heard": "Type what you hear",
  // A script's letter (kana-ja), its step's own words.
  "type-sound": "Type how it's said",
  // A sentence read aloud (Say it when it shows the sentence; a practice card), its button's words.
  "read-aloud": "Read it aloud",
  // Lessons jumped past and marked done on the path ("Yes, mark them done").
  marked: "Marked as done",
  // A lesson's new thing, met: nothing asked, so never graded, but named all the same.
  meet: "Met in a lesson",
  intro: "Introduced in a lesson",
  story: "Read a story",
  speed: "Speed round",
  speaking: "A speaking task",
  "unit-test": "Unit test",
  // The tier card, read once on the Practice tab (know/tier-card.js).
  "tier-card": "Read about tiers",
  reader: "Reading",
  // The Vocabulary hub's (vocab/learn.js: "vocab-" and the question's kind).
  "vocab-card": "Met in a word set",
  "vocab-pick-picture": "Choose its picture",
  "vocab-pick-means": "Choose its meaning",
  "vocab-pick-word": "Choose the word",
  "vocab-build": "Build the word",
  "vocab-type": "Type the word",
  "vocab-say": "Say the word",
  "vocab-know-this": "I know this",
  "vocab-test-set": "Test me on this set",
};

/** The activity's name, or null for one nothing here knows (a newer device's, say). */
export function activityName(activity = "") {
  if (Object.hasOwn(OWN, activity)) return OWN[activity];
  const game = Object.hasOwn(AS_GAME, activity) ? AS_GAME[activity] : activity;
  if (Object.hasOwn(GAMES, game)) return GAMES[game].name;
  return null;
}

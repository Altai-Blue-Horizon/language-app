// The turns of a Vocabulary hub session, shared by learning a set (learn.js) and the reviews and Test me (reviews.js): the question on the
// screen (the same until it's answered), how many have been asked, which word came last, and whether speaking is still on. Pure.

/**
 * choose(asked, last): the word to ask next, or null when the session is done; questionOf(word, speaking): its question.
 * A word carries `from`: the turn before which it isn't asked again (next sets it).
 */
export function sessionTurns({ choose, questionOf, speaking = false }) {
  let asked = 0;
  let last = null;
  let now = null; // { word, question, tried }
  let says = speaking;
  const turns = {
    /** The question on the screen, or the next one; null when the session is done. */
    ask() {
      if (now) return now.question;
      const word = choose(asked, last);
      if (!word) return null;
      now = { word, question: questionOf(word, says), tried: false };
      return now.question;
    },
    /** What's on the screen: { word, question, tried }, or null. */
    current: () => now,
    /** The same question once more (a typing slip, speech not understood). */
    retry() {
      now.tried = true;
    },
    /** Another question on the same word, in place of the one on the screen ("I know this"). */
    replace(question) {
      now = { ...now, question, tried: false };
    },
    /** The word's turn is over: it waits `rest` other questions (where there are any) before it comes again. */
    next(word, rest = 0) {
      word.from = asked + 1 + rest;
      last = word;
      asked++;
      now = null;
    },
    /** "Can't speak now": no more speaking in this session; the spoken question on the screen becomes another. */
    skipSpeaking() {
      says = false;
      if (now?.question.kind === "say") now = null;
      return turns.ask();
    },
  };
  return turns;
}

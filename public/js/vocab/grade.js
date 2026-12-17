// A word or phrase typed from memory in the Vocabulary hub (strategy, "The first launch", What counts): right, almost or wrong.
// Pure: what to compare with is given, so it runs in Node.

// As compared: lower case, any apostrophe as ', the marks and spaces around words gone.
const plain = (text) => String(text ?? "").normalize("NFC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{M}\p{N}']+/gu, " ").replace(/ ?' ?/g, "'").trim();
const bare = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("'", "");

/** A word shorter than this has no one-letter slips: ma, mi and me are three words. */
export const SLIP_FROM = 4;

// Whether a and b are one slip of the finger apart: a letter more, less, another, or two changed places.
function oneOff(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/**
 * typed against the texts that are right ([the word, with its article…]): "right", "almost" (an accent, an apostrophe or one letter off: a second
 * try), or "wrong". isWord(text): whether a text is a real word of the language the course has: a slip that makes one is wrong (e for è).
 */
export function gradeTyped(typed, rightTexts, isWord = () => false) {
  const given = plain(typed);
  if (!given) return "wrong";
  const texts = rightTexts.map(plain);
  if (texts.includes(given)) return "right";
  // The words that differ from the nearest right text: each must be a slip, not another word.
  for (const text of texts) {
    const [want, have] = [text.split(" "), given.split(" ")];
    if (want.length !== have.length) {
      // A space more or less is a slip too (buon giorno).
      if (want.join("") === have.join("")) return "almost";
      continue;
    }
    const off = want.map((word, i) => [word, have[i]]).filter(([a, b]) => a !== b);
    if (off.length !== 1) {
      if (bare(text) === bare(given) && !off.some(([, b]) => isWord(b))) return "almost";
      continue;
    }
    const [a, b] = off[0];
    if (isWord(b)) continue;
    if (bare(a) === bare(b) || (a.length >= SLIP_FROM && oneOff(bare(a), bare(b)))) return "almost";
  }
  return "wrong";
}

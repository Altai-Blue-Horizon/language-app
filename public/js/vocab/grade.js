// A word or phrase typed from memory in the Vocabulary hub (strategy, "The first launch", What counts): right, almost or wrong.
// "Almost" is a typing slip, an accent or one letter: a second try. A slip that makes another real word is wrong. Pure: it runs in Node.

// As compared: lower case, any apostrophe as ', the marks around words gone, single spaces.
const plain = (text) => String(text ?? "").normalize("NFC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{M}\p{N}']+/gu, " ").replace(/ ?' ?/g, "'").trim();
// Without accents.
const bare = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");

// Whether a and b are one letter apart: one more, one less, one other, or two side by side swapped.
function oneLetter(a, b) {
  const [x, y] = [[...a], [...b]];
  if (Math.abs(x.length - y.length) > 1) return false;
  let i = 0;
  while (i < x.length && x[i] === y[i]) i++;
  const [p, q] = [x.slice(i).join(""), y.slice(i).join("")];
  return p.slice(1) === q.slice(1) || p.slice(1) === q || p === q.slice(1) || (p[0] === q[1] && p[1] === q[0] && p.slice(2) === q.slice(2));
}

// Whether a and b differ by one accent only (caffe for caffè), not several (perche e for perché è).
function oneAccent(a, b) {
  const [x, y] = [[...a], [...b]];
  return x.length === y.length && bare(a) === bare(b) && x.filter((c, i) => c !== y[i]).length === 1;
}

/**
 * typed against the texts that are right (the word, with its article…): "right", "almost" or "wrong".
 * isWord(text): whether a text is a real word of the course; a slip that makes one (e for è, cosa for casa) is wrong.
 */
export function gradeTyped(typed, rightTexts, isWord = () => false) {
  const given = plain(typed);
  if (!given) return "wrong";
  const texts = rightTexts.map(plain);
  if (texts.includes(given)) return "right";
  for (const text of texts) {
    if (!oneAccent(text, given) && !oneLetter(text, given)) continue;
    // The typed words that aren't the right ones: none may be another real word.
    // (A space more or less is the one letter itself: no word stands in another's place.)
    const [want, have] = [text.split(" "), given.split(" ")];
    const other = want.length === have.length && have.some((word, i) => word !== want[i] && isWord(word));
    if (!other) return "almost";
  }
  return "wrong";
}

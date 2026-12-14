// Word tiles (Rafael, 14 Dec 2026). Pure.
// Capitals: a capital on the sentence's first word gives away which tile comes first, so tiles show it in small letters, unless it's a
// name; a full sentence (what you built, the sentence shown after) is written with its capital.
// Extra words: a bank with one or two words too many was too easy, so it holds about half the answer's length again, 3 to 6.
//
//   extraTiles(n)           how many words a bank holds beyond an answer of n tiles: half of n plus one, rounded up, at least 3, at most 6
//   firstLower(item, phraseText, items)
//                           the sentence's words for its tiles, as written but for the first: in small letters when it is a word of the
//                           language (it has a lemma, opens one of the sentence's phrases, or is written in small letters somewhere in
//                           the course's sentences, as Ho in "Non ho tempo"); a name, never written so, keeps its capital
//   literalFirstLower(item) the same for its word-for-word English tiles: the first in small letters but for I (I'm, I'd …) and a name
//                           (written as in the sentence: Marco)
//   withCapital(text)       a sentence's first letter in capitals, past any opening marks (¿ ¡ «)

const lower = (text) => text.charAt(0).toLocaleLowerCase() + text.slice(1);
const bare = (text) => String(text ?? "").replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "").toLocaleLowerCase();

// Every word written in small letters somewhere in a course's sentences, worked out once per sentence list.
const SMALL = new WeakMap();
function writtenSmall(items) {
  if (!Array.isArray(items)) return new Set();
  if (!SMALL.has(items)) {
    const small = new Set();
    for (const item of items) for (const [text] of item?.words ?? []) {
      const word = String(text ?? "").replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
      if (word && word === word.toLocaleLowerCase() && word !== word.toLocaleUpperCase()) small.add(word);
    }
    SMALL.set(items, small);
  }
  return SMALL.get(items);
}

/** Whether the sentence's first word is a word of the language (and not a name); see the top of this file. */
export function firstIsWord(item, phraseText = () => "", items = []) {
  const [text, lemma] = item.words[0] ?? [];
  if (typeof lemma === "string" && lemma) return true;
  const first = bare(text);
  if ((item.chunks ?? []).some((id) => bare(String(phraseText(id)).split(/\s+/)[0]) === first)) return true;
  return writtenSmall(items).has(first);
}

export function firstLower(item, phraseText, items) {
  const texts = item.words.map(([text]) => String(text));
  if (texts.length && firstIsWord(item, phraseText, items)) texts[0] = lower(texts[0]);
  return texts;
}

export function literalFirstLower(item, phraseText, items) {
  const texts = (item.literal ?? []).map(([text]) => String(text));
  if (!texts.length) return texts;
  const name = bare(texts[0]) === bare(item.words?.[0]?.[0]) && !firstIsWord(item, phraseText, items);
  if (!name && !/^I(?:'m|'d|'ll|'ve)?$/.test(texts[0])) texts[0] = lower(texts[0]);
  return texts;
}

export function withCapital(text) {
  const value = String(text ?? "");
  const at = value.search(/[\p{L}]/u);
  return at < 0 ? value : value.slice(0, at) + value.charAt(at).toLocaleUpperCase() + value.slice(at + 1);
}

export const EXTRA_TILES = { least: 3, most: 6 };
export const extraTiles = (n) => Math.min(EXTRA_TILES.most, Math.max(EXTRA_TILES.least, Math.ceil(n / 2) + 1));

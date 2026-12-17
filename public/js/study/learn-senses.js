// Which of a word's senses a sentence uses, read off the sentence's own word-for-word English (its literal line): a pack writes one line
// per sentence, in chunks that may hold several words, never a gloss per word, so a word's meaning here is the senses of its whole
// gloss (WORDS, or the senses its form can carry) whose words that line has. Pure, no DOM: plain Node tests it (scripts/test-learn-senses.mjs).
// "naar" (to, toward; at; for; like (taste, smell); unpleasant, nasty) in "Tomorrow go we to grandma" is "to, toward".

// Words a sense names that say nothing about which sense it is.
const QUIET = new Set(["a", "an", "the", "of", "one", "one's", "someone", "something", "somebody", "sb", "sth", "etc"]);
const wordsOf = (text) => String(text ?? "").toLocaleLowerCase("en").replace(/[’']/g, "'").match(/[a-z0-9']+/g) ?? [];

// A sense's alternatives ("to, toward" is two), each as the words that must all be in the line: its parenthesis left out ("like (taste,
// smell)" is "like"), a verb's "to" (to drink: drink) and the quiet words dropped, unless nothing else is left ("to" itself).
function alternatives(sense) {
  return sense
    .replace(/\([^)]*\)/g, " ")
    .split(/,|\//)
    .map((alt) => {
      const all = wordsOf(alt);
      const verb = all[0] === "to" && all.length > 1 ? all.slice(1) : all;
      const loud = verb.filter((word) => !QUIET.has(word));
      return loud.length ? loud : verb;
    })
    .filter((alt) => alt.length);
}

// English verbs whose forms aren't the word plus an ending: the line says "are" or "went" where a sense says "to be" or "to go".
const IRREGULAR = {
  be: "am is are was were been being 'm 're 's",
  have: "has had having 've 'd",
  do: "does did done doing",
  go: "goes went gone going",
  get: "got gotten getting",
  make: "made",
  take: "took taken",
  see: "saw seen",
  come: "came",
  know: "knew known",
  think: "thought",
  say: "said",
  give: "gave given",
  find: "found",
  tell: "told",
  become: "became",
  leave: "left",
  feel: "felt",
  bring: "brought",
  begin: "began begun",
  keep: "kept",
  hold: "held",
  write: "wrote written",
  stand: "stood",
  hear: "heard",
  mean: "meant",
  meet: "met",
  run: "ran running",
  pay: "paid",
  sit: "sat sitting",
  speak: "spoke spoken",
  lie: "lay lain lying",
  lead: "led",
  grow: "grew grown",
  lose: "lost",
  fall: "fell fallen",
  send: "sent",
  build: "built",
  understand: "understood",
  draw: "drew drawn",
  break: "broke broken",
  spend: "spent",
  drive: "drove driven",
  buy: "bought",
  wear: "wore worn",
  choose: "chose chosen",
  eat: "ate eaten",
  drink: "drank drunk",
  sleep: "slept",
  swim: "swam swum swimming",
  sing: "sang sung",
  fly: "flew flown",
  forget: "forgot forgotten",
  catch: "caught",
  teach: "taught",
  fight: "fought",
  throw: "threw thrown",
  sell: "sold",
  win: "won winning",
  steal: "stole stolen",
  hide: "hid hidden",
  ride: "rode ridden",
  shake: "shook shaken",
  wake: "woke woken",
  hang: "hung",
  shoot: "shot",
  can: "could",
  will: "would 'll",
  shall: "should",
  may: "might",
};
const IRREGULAR_FORMS = Object.fromEntries(Object.entries(IRREGULAR).map(([word, forms]) => [word, new Set(forms.split(" "))]));

// An English word of the line standing for a sense's word: the same; one of its forms above; or it with an ending English adds (drinks,
// going, boxes, tried, stopped).
function stands(lineWord, word) {
  if (lineWord === word || IRREGULAR_FORMS[word]?.has(lineWord)) return true;
  if (word.length < 3) return false;
  if (word.endsWith("y") && [`${word.slice(0, -1)}ies`, `${word.slice(0, -1)}ied`].includes(lineWord)) return true;
  if ([`${word}${word.at(-1)}ed`, `${word}${word.at(-1)}ing`].includes(lineWord)) return true;
  const stem = word.replace(/e$/, "");
  if (!lineWord.startsWith(stem)) return false;
  return ["s", "es", "d", "ed", "ing", "e", "er", "est", "'s"].includes(lineWord.slice(stem.length));
}

/**
 * The senses of `gloss` (its "; " parts, as written) whose words the literal line uses, in the gloss's order; [] when none does. A gloss of
 * one sense is returned whole only if the line uses it too, so a caller can tell "this one" from "not said".
 */
export function sensesIn(gloss, literal) {
  return senseMatches(gloss, wordsOf(literal)).map((one) => one.sense);
}

// Each sense the line uses, with the line words (by place) each of its alternatives that the line has would take.
function senseMatches(gloss, line) {
  const senses = String(gloss ?? "")
    .split(";")
    .map((sense) => sense.trim())
    .filter(Boolean);
  return senses
    .map((sense) => ({ sense, uses: alternatives(sense).map((alt) => alt.map((word) => line.findIndex((lineWord) => stands(lineWord, word)))).filter((at) => at.every((i) => i >= 0)) }))
    .filter((one) => one.uses.length);
}

/**
 * The same for every word of one sentence at once (glosses: each word's gloss, or null): a line word one word's only sense takes isn't
 * another's too, so where a word has several senses the line has, those whose every alternative needs a word another has taken go (Ze in
 * "She is happy with her work" is she, not her: haar has it). Never all of them. [[sense…]] per word, as sensesIn.
 */
export function sentenceSenses(glosses, literal) {
  const line = wordsOf(literal);
  const found = glosses.map((gloss) => (gloss ? senseMatches(gloss, line) : []));
  const taken = new Set();
  for (const one of found) if (one.length === 1 && one[0].uses.length === 1) for (const at of one[0].uses[0]) taken.add(at);
  return found.map((one) => {
    if (one.length < 2) return one.map((match) => match.sense);
    const free = one.filter((match) => match.uses.some((at) => at.every((i) => !taken.has(i))));
    const kept = free.length ? free : one;
    // A sense whose line words are all inside another's goes to it ("at home" over "home").
    const words = (match) => new Set(match.uses.flat());
    const inside = (a, b) => a !== b && [...words(a)].every((i) => words(b).has(i)) && words(b).size > words(a).size;
    return kept.filter((match) => !kept.some((other) => inside(match, other))).map((match) => match.sense);
  });
}

/**
 * Whether the drawing a lesson gave a word belongs beside a sentence (learn-more.js: a word's page opened from a card, the card's sentence first):
 * the sentence uses the sense the lesson teaches. Its literal line has the lesson's English itself (`taught`, as a lesson writes it: "halen =
 * fetch", "the tire"; steeds "repeatedly", in no sense of its gloss), or every sense the line uses for the word at `at` (sentenceSenses, each
 * word's gloss in `glosses`) is one of the gloss's that the lesson's English names (fetch: "to get, to fetch", so "Get you bread" fits). A gloss
 * of one sense fits when that sense is the lesson's. A line that uses another sense, or tells none, doesn't, nor does a gloss whose senses the
 * lesson's English names none of: a missing picture rather than a wrong one (halen's dog fetching a stick beside "we caught the train", band's
 * tire beside a music band, zu's overflowing coffee beside "I go to school").
 */

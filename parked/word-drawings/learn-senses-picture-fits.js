// Cut from public/js/study/learn-senses.js (17 Dec 2026): whether a lesson's own drawing fits the sense a sentence uses.

// How a sentence's own English uses a word whose every use a word-for-word line writes alike: HAVE as "have" whether it's owned ("I have a dog"),
// the perfect's helper ("I have eaten") or a must ("I have to go"); the answer "no" ("No, thanks") and the "no" of "there's no milk". A lesson
// that teaches one of these words in its English shows its drawing only where the sentence's English uses it as the lesson's own sentences
// do (usesIn): "I'm hungry", "He's twenty" and "There are two bathrooms" don't say "have" at all, and the literal "I have hunger" can't tell.
const USE_WORDS = { have: "have", has: "have", had: "have", be: "be", am: "be", is: "be", are: "be", was: "be", were: "be", been: "be", being: "be", no: "no" };
// A participle in the clause after HAVE or BE makes it a helper ("has that cyclist won", "have clearly been"): an -ed word (not one of these),
// or an irregular one; not one that's an adjective after a determiner ("a broken phone").
const PARTICIPLES = new Set(
  ("been done gone seen taken given eaten written spoken broken chosen driven fallen forgotten gotten hidden ridden risen shaken stolen thrown " +
    "woken worn known grown drawn flown sung swum drunk begun sunk rung shown beaten bitten frozen forgiven mistaken torn sworn had made said " +
    "found told left felt brought kept held stood heard meant met paid sat led lost sent built understood spent bought caught taught fought sold " +
    "won hung shot slept read put cut set let hit hurt shut thought come become run stung struck stuck dug spun swung fed fled lit laid sought " +
    "wept swept crept dealt dreamt learnt burnt lent bent spread split quit bet burst cast broadcast upset cost ground stunk shrunk sprung slung " +
    "clung wrung strung flung bound wound slid sped shone woven").split(" "),
);
const NOT_PARTICIPLES = new Set("need seed feed deed reed weed heed speed breed bleed greed shed hundred sacred naked wicked bread beloved".split(" "));
const participle = (word) => PARTICIPLES.has(word) || (word.length > 3 && word.endsWith("ed") && !NOT_PARTICIPLES.has(word));
const DETERMINERS = new Set("a an the my your his her its our their this these those some any no every each".split(" "));
// Words between a verb and what it takes that say nothing about the use ("have never been", "have already eaten").
const BETWEEN = new Set("not never already just ever also still always really only all both even often recently finally actually probably got".split(" "));
// Where a clause ends: a mark, or a word that joins another clause on.
const PUNCT = /^[.,!?;:…—–]$/;
const JOINS = new Set("and but or because so if when while than though although whether".split(" "));
// The sentence's English as words and marks, its contractions spelled out ("I've" → I have, "don't" → do not, "there's" → there is).
function englishTokens(text) {
  return String(text ?? "")
    .toLocaleLowerCase("en")
    .replace(/[’']/g, "'")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\bcan't\b/g, "can not")
    .replace(/n't\b/g, " not")
    .replace(/'ve\b/g, " have")
    .replace(/'re\b/g, " are")
    .replace(/'m\b/g, " am")
    .replace(/\b(there|here|it|that|what|where|who)'s\b/g, "$1 is")
    .match(/[a-z0-9]+(?:[-'][a-z0-9]+)*|[.,!?;:…—–]/g) ?? [];
}
// Each use the English makes of the USE_WORDS: "have:plain" (owns), "have:helper" (a participle in its clause), "have:to" (must), "no:alone" (the
// answer, a clause by itself), "no:plain" (none of something).
export function usesIn(text) {
  const tokens = englishTokens(text);
  const uses = new Set();
  tokens.forEach((token, i) => {
    const word = USE_WORDS[token];
    if (!word) return;
    let j = i + 1;
    while (BETWEEN.has(tokens[j])) j++;
    const next = tokens[j];
    if (next === undefined || PUNCT.test(next)) return uses.add(`${word}:alone`);
    if (next === "to") return uses.add(`${word}:to`);
    if (word !== "no")
      for (let k = j; k < tokens.length && !PUNCT.test(tokens[k]) && !JOINS.has(tokens[k]); k++)
        if (participle(tokens[k]) && !DETERMINERS.has(tokens[k - 1])) return uses.add(`${word}:helper`);
    uses.add(`${word}:plain`);
  });
  return uses;
}

/**
 * … (as below), and for a lesson whose English is one of the USE_WORDS (HAVE, BE, "no"), the sentence's English using them only as the lesson's
 * own sentences' English does, and its word-for-word line making no helper or must of them that theirs never make: "I'm hungry" says no have,
 * "I have eaten" helps, "I have to go" must, "There's no milk" isn't the answer "No, thanks"; the French "J'ai mangé" reads "I had pizza", but
 * its line "I have eaten a pizza" helps. means: the sentence's English; lesson: the lesson's own sentences that use the word, { means, literal }.
 * Without them, as before.
 */
// The USE_WORDS a lesson's English is, each alone (its subject, a verb's "to", do and not set aside: "I have", "to have", "doesn't have",
// "there is", "no"), never inside a phrase of more ("have to", "be able to": those say their own sense).
const ASIDE = new Set("i you he she it we they there do does did not".split(" "));
export function useWordsTaught(taught) {
  const words = new Set();
  for (const part of String(taught ?? "").split(";"))
    for (const alt of part.split(" = ").at(-1).replace(/\([^)]*\)/g, " ").split(/,|\//)) {
      const tokens = englishTokens(alt).filter((word) => !PUNCT.test(word));
      const rest = (tokens[0] === "to" ? tokens.slice(1) : tokens).filter((word) => !ASIDE.has(word));
      if (!rest.length) continue;
      // An alternative of its own sense ("lies" beside "is"): the lesson's English says which sense, as before.
      if (rest.length !== 1 || !USE_WORDS[rest[0]]) return new Set();
      words.add(USE_WORDS[rest[0]]);
    }
  return words;
}

export function pictureFits(glosses, literal, at, taught, { means, lesson } = {}) {
  if (!senseFits(glosses, literal, at, taught)) return false;
  const taughtWords = useWordsTaught(taught);
  if (!taughtWords.size || means === undefined || !lesson) return true;
  const ours = (uses) => [...uses].filter((use) => taughtWords.has(use.split(":")[0]));
  const lessonSays = new Set(lesson.flatMap((line) => ours(usesIn(line.means))));
  const lessonLines = new Set(lesson.flatMap((line) => ours(usesIn(line.literal))));
  const lineUses = ours(usesIn(literal));
  // The lesson's English never says it (geen "no": "I don't have any money"): the word-for-word lines are read against each other instead;
  // neither says it, nothing to tell by.
  if (!lessonSays.size) return !lessonLines.size || (lineUses.length > 0 && lineUses.every((use) => lessonLines.has(use)));
  const here = ours(usesIn(means));
  if (!here.length || !here.every((use) => lessonSays.has(use))) return false;
  return lineUses.every((use) => !/:(helper|to)$/.test(use) || lessonLines.has(use));
}

function senseFits(glosses, literal, at, taught) {
  const gloss = glosses[at];
  const english = String(taught ?? "")
    .split(";")
    .map((part) => part.split(" = ").at(-1).trim())
    .filter(Boolean);
  if (english.some((sense) => sensesIn(sense, literal).length)) return true;
  const lessons = sensesIn(gloss, english.join("; "));
  if (!lessons.length) return false;
  // A gloss of one sense, that sense the lesson's: the word means nothing else. (Whose sense it is is asked first: a pack's gloss of one sense
  // may be another than the lesson's, starter-de's zu "to" against path-de's "too", and the view takes the first pack's.)
  if (String(gloss ?? "").split(";").filter((sense) => sense.trim()).length < 2) return true;
  const here = sentenceSenses(glosses, literal)[at] ?? [];
  return here.length > 0 && here.every((sense) => lessons.includes(sense));
}

// The word sets of the Vocabulary hub (strategy, "The first launch", Sets): a course's lessons, in the course's order, each its new words and
// fixed phrases. Pure: the pack, the course plan and the pictures are given, so it runs in Node.

import { articled } from "../study/lesson.js";

/**
 * [{ id (the lesson's: it-a1/ciao), title, unit, things }]. A thing: { unit, text, also, means, note?, forms, picture?, cardPicture?, phrase? }.
 *   A word belongs to the first set that has it: where a later lesson takes it up again for another form (al = a + il), that is Grammar's.
 *   means: its English alone, which a question can show (the pack's words); note: what its lesson adds, for its card.
 *   also: other right ways to write it (with its article). picturesOf(unit): study/pictures.js's.
 */
export function wordSets(pack, course, picturesOf = () => ({})) {
  const lessons = new Map(pack.lessons.map((lesson) => [`${pack.id}/${lesson.id}`, lesson]));
  const taken = new Set();
  const first = (thing) => !taken.has(thing.unit) && taken.add(thing.unit);
  return course.units
    .flatMap((unit) => unit.path.filter((stop) => stop.lesson).map((stop) => ({ unit, id: stop.lesson, lesson: lessons.get(stop.lesson) })))
    .filter(({ lesson }) => lesson)
    .map(({ unit, id, lesson }) => ({
      id,
      title: lesson.title,
      unit: unit.id,
      things: [
        ...(lesson.phrases ?? []).filter((key) => pack.chunks[key]).map((key) => {
          const { text, en, about } = pack.chunks[key];
          return { unit: `c:${key}`, text, also: [], means: en, ...(about ? { note: about } : {}), forms: [], phrase: true };
        }),
        ...(lesson.words ?? []).map((word) => {
          const means = pack.words[word.lemma] || word.means;
          return {
            unit: `w:${word.lemma}`,
            text: word.lemma,
            also: word.article ? [articled(word.article, word.lemma)] : [],
            means,
            ...(word.means && word.means !== means ? { note: word.means } : {}),
            forms: (word.forms ?? []).filter((form) => form !== word.lemma),
          };
        }),
      ]
        .filter(first)
        .map((thing) => ({ ...thing, ...picturesOf(thing.unit) })),
    }))
    .filter((set) => set.things.length);
}

/** Whether a text is a real word of the course: every form its sentences write, and the words of its sets (grade.js: a slip that makes one is wrong). */
export function realWords(pack) {
  const bare = (text) => text.toLowerCase().replace(/[’]/g, "'").replace(/^[^\p{L}]+|[^\p{L}']+$/gu, "");
  const words = new Set(Object.keys(pack.words).map(bare));
  for (const item of pack.items) for (const [text] of item.words ?? []) words.add(bare(text));
  for (const lesson of pack.lessons) for (const word of lesson.words ?? []) for (const form of word.forms ?? []) words.add(bare(form));
  return (text) => words.has(bare(text));
}

#!/usr/bin/env node
// The book and weave contract (public/js/read/book-format.js), case by case. Every fixture is made up for the test.
// Cases marked "ledger" are defect classes that shipped in an earlier diglot pipeline; each must fail here (or, for
// rules that would also reject right answers, must pass here and be left to the audit). Exit 0 = pass.

import assert from "node:assert/strict";
import {
  tokenize, splitWords, segmentSentences, bookVersion, sentenceHash, validateBook, validateWeave, sentenceProblems,
  movedOf, englishOrderOf, literalLineOf, weaveSentence, weaveAt, coverageOf, frameOf, helpSentence, helpLiteralLineOf,
  validateFrequency, everydayShare, frequencyRanks, picturePath, coverPicture, rightsProblems, joinsNext, joinWords, gapBetween,
  validateDefinitions, DEFINITION_POS, glossFrame,
  LANGUAGES, layerCredit, MADE_WITH_AI,
} from "../public/js/read/book-format.js";
import { auditWeave } from "../public/js/read/weave-audit.js";
import { bookFromText } from "../public/js/read/import-text.js";

let passed = 0;
const failures = [];
async function test(name, fn) {
  try {
    await fn();
    passed++;
  } catch (error) {
    failures.push(`${name}\n    ${error.message.split("\n").join("\n    ")}`);
  }
}

// ---------- tokenize ----------

// ---------- a language written without spaces ----------

const fixedBook = async (lang, words) => {
  const book = { format: "lexicommons-book", v: 1, id: `test-${lang}`, title: "T", authors: [], lang, rights: null, words, italic: [], paras: [{ k: "p", s: 0, e: words.length }], chapters: [] };
  book.sentences = segmentSentences(book.words, book.paras, lang);
  book.version = await bookVersion(book);
  return book;
};

await test("a pasted Japanese or Chinese text comes in as a book: split into words, its sentences found, its title joined with no spaces", async () => {
  const ja = await bookFromText("今日はいい天気です。私は公園で本を読みます。\n\n明日は学校に行きます。", { lang: "ja" });
  assert.equal(ja.lang, "ja");
  assert.ok(ja.words.length >= 12 && ja.paras.length === 2 && ja.sentences.length === 3, `${ja.words.length} words, ${ja.paras.length} paragraphs, ${ja.sentences.length} sentences`);
  assert.ok(!/\s/u.test(ja.title) && ja.title.startsWith("今日は"), `title: ${ja.title}`);
  assert.deepEqual(await validateBook(ja), []);
  const zh = await bookFromText("今天天气很好。我在公园看书。", { lang: "zh" });
  assert.ok(zh.words.length >= 4 && zh.sentences.length === 2, `${zh.words.length} words, ${zh.sentences.length} sentences`);
  // The control: read as English (the importer from before, for a file), a paragraph is one word.
  const asEnglish = await bookFromText("今日はいい天気です。私は公園で本を読みます。", { lang: "en" });
  assert.equal(asEnglish.words.length, 1);
});


// ---------- sentences ----------

const para = (words, k = "p") => [{ k, s: 0, e: words.length }];
const sentencesOf = (text, lang = "en") => {
  const words = tokenize(text);
  return segmentSentences(words, para(words), lang).map(([s, e]) => words.slice(s, e).join(" "));
};


// ---------- a valid book ----------

async function makeBook(text = "Alice was tired. She sat down.", { id = "test-book", lang = "en" } = {}) {
  const words = tokenize(text, lang);
  const paras = [{ k: "p", s: 0, e: words.length }];
  const book = {
    format: "lexicommons-book", v: 1, id, version: "", title: "Test", authors: [], lang,
    source: { kind: "paste" }, rights: { us: true, eu: true, basis: "made for the test", licence: "CC0-1.0" },
    words, italic: [], paras, chapters: [{ title: "One", para: 0 }], sentences: segmentSentences(words, paras, lang),
  };
  book.version = await bookVersion(book);
  return book;
}


// ---------- a valid weave ----------

// "Alice was tired. She sat down." → "Alice was moe. Ze ging zitten."
async function makeWeave(book) {
  const sentences = [];
  const data = [
    {
      t: [["Alice", null], ["was", "zijn"], ["moe.", "moe"]],
      text: "Alice was moe.",
      m: [["Alice", "Alice", [0], null], ["was", "was", [1], "zijn"], ["moe.", "tired", [2], "moe"]],
      c: [],
    },
    {
      t: [["Ze", "zij"], ["ging zitten", "gaan"], ["neer.", "neer"]],
      text: "Ze ging zitten.",
      m: [["Ze", "She", [0], "zij"], ["ging", "sat", [1], "gaan"], ["zitten.", "down", [1, 2], "zitten"]],
      u: [[1, 2, "ging zitten."]],
    },
  ];
  for (const [x, [s, e]] of book.sentences.entries()) sentences.push({ s, e, h: await sentenceHash(book.words, s, e), ...data[x] });
  return {
    format: "lexicommons-weave", v: 1, kind: "weave", book: book.id, bookVersion: book.version, from: "en", to: "nl",
    variant: "nl-NL", licence: "CC BY-SA 4.0", made: { pipeline: "test" }, sentences,
  };
}
const clone = (x) => structuredClone(x);
const problemsOf = async (book, weave, options) => validateWeave(weave, book, options);
const BOOK = await makeBook();
const WEAVE = await makeWeave(BOOK);

// ---------- Japanese and Chinese: words split in the file, readings ----------


// "Alice was tired." woven into Japanese and Chinese, each word with kanji or hanzi carrying its reading.
async function makeCjkWeave(to, t, text, m) {
  const book = await makeBook("Alice was tired.");
  const [s, e] = book.sentences[0];
  const sentences = [{ s, e, h: await sentenceHash(book.words, s, e), t, text, m, c: [] }];
  return { book, weave: { format: "lexicommons-weave", v: 1, kind: "weave", book: book.id, bookVersion: book.version, from: "en", to, licence: "CC BY-SA 4.0", made: { pipeline: "test" }, sentences } };
}
const JA_WEAVE = () =>
  makeCjkWeave(
    "ja",
    [["Alice", null], ["was", null], ["疲れた.", "疲れる", "つかれた"]],
    "アリスは疲れていました。",
    [["アリス", "Alice", [0], null], ["は", "は", [], null], ["疲れていました。", "was tired", [1, 2], "疲れる", "つかれていました"]],
  );
const ZH_WEAVE = () =>
  makeCjkWeave(
    "zh",
    [["Alice", null], ["was", null], ["累了.", "累", "lèi le"]],
    "爱丽丝累了。",
    [["爱丽丝", "Alice", [0], null, "Ài lì sī"], ["累了。", "was tired", [1, 2], "累", "lèi le"]],
  );


// ---------- the literal line ----------

// "I read a book yesterday." → "Ik heb gisteren een boek gelezen."
const M = [["Ik", "I", [0], "ik"], ["heb", "have", [1], "hebben"], ["gisteren", "yesterday", [4], "gisteren"], ["een", "a", [2], "een"], ["boek", "book", [3], "boek"], ["gelezen.", "read", [1], "lezen"]];


// ---------- what the reader shows ----------


// ---------- a help layer ----------

// A Dutch book with English help: "Ik heb gisteren een boek gelezen." → "I read a book yesterday."
const HELP_BOOK = await makeBook("Ik heb gisteren een boek gelezen.", { lang: "nl" });
const HELP = {
  s: 0, e: 6, h: await sentenceHash(HELP_BOOK.words, 0, 6),
  t: [["I", "ik"], ["have", "hebben"], ["yesterday", "gisteren"], ["a", "een"], ["book", "boek"], ["read.", "lezen"]],
  text: "I read a book yesterday.",
  m: [["I", "Ik", [0], null], ["read", "heb gelezen", [1, 5], null], ["a", "een", [3], null], ["book", "boek", [4], null], ["yesterday.", "gisteren", [2], null]],
  c: ["perfect"],
};


// ---------- a picture book ----------

async function makePictureBook(change = {}) {
  const lang = "nl";
  const title = tokenize("De natte jas", lang);
  const one = tokenize("Het regent.", lang);
  const two = tokenize("Ik ga naar buiten, maar mijn jas is nat.", lang);
  const words = [...title, ...one, ...two];
  const paras = [{ k: "h", s: 0, e: 3 }, { k: "p", s: 3, e: 5 }, { k: "p", s: 5, e: 14 }];
  const book = {
    format: "lexicommons-book", v: 1, id: "test-picture-book", version: "", title: "De natte jas", authors: [], lang,
    source: { kind: "paste" }, rights: { us: false, eu: false, basis: "made for the test", licence: "CC0-1.0" },
    words, italic: [], paras, chapters: [], sentences: segmentSentences(words, paras, lang),
    pages: [{ s: 0, e: 3, picture: 0 }, { s: 3, e: 14, picture: 1 }],
    pictures: [
      { file: "0123456789abcdef.jpg", w: 1073, h: 513, alt: "A boy holding a coat", credit: "A made-up illustrator" },
      { file: "fedcba9876543210.jpg", w: 1073, h: 513, alt: "Rain on a window", credit: "A made-up illustrator" },
    ],
    breaks: [9],
    ...change,
  };
  book.version = await bookVersion(book);
  return book;
}





const defsProblems = (defs, options = { layer: WEAVE, layerSha: "0123456789ab" }) => validateDefinitions(defs, BOOK, options).join(" | ");





// ---------- the word-frequency list ----------

const LIST = {
  format: "lexicommons-frequency",
  v: 1,
  lang: "nl",
  unit: "lemma",
  corpus: { name: "a made-up corpus", tokens: 120, counted: 100, dropped: 20 },
  licence: "CC-BY-SA-4.0",
  attribution: [{ what: "word counts", name: "A made-up list", url: "https://example.org/list" }],
  lemmas: [["ik", 40], ["zijn", 30], ["huis", 20], ["m'n", 5]],
};
const listWith = (change) => ({ ...structuredClone(LIST), ...change });








// ---------- whether a book may be shared ----------


// ---------- the audit (public/js/read/weave-audit.js) ----------

await test("audit: a valid weave holds both invariants at every bank", async () => {
  const { report, problems } = await auditWeave(BOOK, WEAVE);
  assert.deepEqual(problems, []);
  assert.equal(report.ok, true);
  assert.deepEqual(report.invariants, { "known-but-silent": 0, "unknown-shown": 0, doubled: 0 });
  assert.deepEqual(Object.keys(report.banks), ["none", "top100", "top400", "top1200", "all"]);
  // Every lemma known: the idiom (ging zitten) shows over its run, so 4 of the 5 learnable words show one by one.
  assert.deepEqual(report.banks.all, { lemmas: 5, shownInTarget: 80, sentencesFullyKnown: 2 });
  assert.deepEqual(report.banks.none, { lemmas: 0, shownInTarget: 0, sentencesFullyKnown: 0 });
});
await test("audit: one target word shown twice in a row for two book words fails (a group without its upgrade); with the upgrade, the book's own repeats and two clauses it doesn't", async () => {
  // The plant: "sat down" as one verb group, both words "ging zitten", without the upgrade that shows it once.
  const planted = clone(WEAVE);
  planted.sentences[1].t[2] = ["ging zitten.", "gaan"];
  delete planted.sentences[1].u;
  const bad = await auditWeave(BOOK, planted);
  assert.equal(bad.report.invariants.doubled, 1, JSON.stringify(bad.report.invariants));
  assert.equal(bad.report.ok, false);
  assert.deepEqual(bad.report.findings.doubled.samples[0], { x: 1, words: "sat down.", shown: "ging zitten ging zitten.", bank: "top100" });
  // The same group with its upgrade over both words: shown once.
  const grouped = clone(planted);
  grouped.sentences[1].u = [[1, 2, "ging zitten."]];
  const good = await auditWeave(BOOK, grouped);
  assert.equal(good.report.invariants.doubled, 0);
  assert.equal(good.report.ok, true);
  // A longer upgrade over the pair waits for every word in it: before then the pair shows twice, found at the pair's own bank.
  const book = await makeBook("He tried to find the way.");
  const [s, e] = book.sentences[0];
  const t = [["Él", "él"], ["intentó", "intentar"], ["encontrar", "encontrar"], ["encontrar", "encontrar"], ["el", "el"], ["camino.", "camino"]];
  const m = [["Intentó", "he tried", [0, 1], "intentar"], ["encontrar", "to find", [2, 3], "encontrar"], ["el", "the", [4], "el"], ["camino.", "way", [5], "camino"]];
  const weaveOf = async (u) => ({ ...clone(WEAVE), to: "es", variant: undefined, book: book.id, bookVersion: book.version, sentences: [{ s, e, h: await sentenceHash(book.words, s, e), t, text: "Intentó encontrar el camino.", m, ...(u ? { u } : {}), c: [] }] });
  const long = await auditWeave(book, await weaveOf([[2, 4, "encontrar el camino."]]));
  assert.deepEqual(long.problems, []);
  assert.equal(long.report.invariants.doubled, 1);
  assert.equal(long.report.findings.doubled.samples[0].bank, "just encontrar, encontrar");
  assert.equal((await auditWeave(book, await weaveOf([[2, 2, "encontrar"]]))).report.invariants.doubled, 0);
  // The book repeating itself, and two clauses with punctuation between them: no double.
  const said = await makeBook("Run run, he said.");
  const [rs, re] = said.sentences[0];
  const repeat = { ...clone(WEAVE), to: "es", variant: undefined, book: said.id, bookVersion: said.version, sentences: [{ s: rs, e: re, h: await sentenceHash(said.words, rs, re), t: [["Corre", "correr"], ["corre,", "correr"], ["él", "él"], ["dijo.", "decir"]], text: "Corre corre, dijo él.", m: [["Corre", "Run", [0], "correr"], ["corre,", "run", [1], "correr"], ["dijo", "said", [3], "decir"], ["él.", "he", [2], "él"]], c: [] }] };
  assert.equal((await auditWeave(said, repeat)).report.invariants.doubled, 0);
  const near = await makeBook("Near him, he heard it.");
  const [ns, ne] = near.sentences[0];
  const clauses = { ...clone(WEAVE), to: "es", variant: undefined, book: near.id, bookVersion: near.version, sentences: [{ s: ns, e: ne, h: await sentenceHash(near.words, ns, ne), t: [["Cerca de", "cerca"], ["él,", "él"], ["él", "él"], ["oyó", "oír"], ["lo.", "lo"]], text: "Cerca de él, lo oyó.", m: [["Cerca", "near", [0], "cerca"], ["de", "near", [0], "de"], ["él,", "him", [1], "él"], ["lo", "it", [4], "lo"], ["oyó.", "he heard", [2, 3], "oír"]], c: [] }] };
  assert.equal((await auditWeave(near, clauses)).report.invariants.doubled, 0);
});
await test("audit: a weave that doesn't validate is not ok, and says why", async () => {
  const broken = clone(WEAVE);
  broken.sentences[0].t.pop();
  const { report, problems } = await auditWeave(BOOK, broken);
  assert.equal(report.ok, false);
  assert.equal(report.valid, false);
  assert.ok(problems.length > 0 && report.validation.length === problems.length);
});
await test("audit: findings are for reading, never a failure (a word left in English with a lemma)", async () => {
  const odd = clone(WEAVE);
  odd.sentences[0].t[2] = ["tired.", "moe"];
  const { report } = await auditWeave(BOOK, odd);
  assert.equal(report.ok, true);
  // "was" (zijn) was already one; "tired." glossed as itself is the second.
  assert.equal(report.findings["same-as-english"].count, 2);
});
await test("audit: samples are capped, counts aren't", async () => {
  const odd = clone(WEAVE);
  odd.sentences[0].t[2] = ["tired.", "moe"];
  odd.sentences[1].t[0] = ["She", "zij"];
  const { report } = await auditWeave(BOOK, odd, { samples: 1 });
  assert.equal(report.findings["same-as-english"].count, 3);
  assert.equal(report.findings["same-as-english"].samples.length, 1);
});


// ---------- an abbreviation's full stop, a final apostrophe, words joined as the language writes them ----------



// A woven sentence with every lemma known (t's lemmas), shown in a language.
function shownIn(lang, words, t, { text = "x", known = null, from = "en" } = {}) {
  const sentence = { s: 0, e: words.length, t, text, m: [] };
  const bank = known ?? new Set(t.map(([, lemma]) => lemma).filter(Boolean));
  const view = weaveSentence(sentence, words, bank, { lang, from });
  return { view, line: view.words.filter((w) => w.show !== "hidden").map((w) => w.text).join(" ") };
}


const parallelProblems = async (change, book) => {
  const b = book ?? (await makePictureBook());
  return (await validateWeave(makeParallel(b, change), b)).join("\n");
};


if (failures.length) {
  console.error(`book format: ${passed} passed, ${failures.length} failed\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`book format: ${passed}/${passed} passed`);

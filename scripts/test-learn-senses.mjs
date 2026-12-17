// Which of a word's senses a sentence uses (study/learn-senses.js): the senses of its gloss whose words the sentence's word-for-word line has,
// for the list of a sentence's words in the drawer an answer's "?" opens (study/learn-more.js), so a word shows what it means there and not
// its whole dictionary entry. Cases from the packs themselves, each with what a rule that showed the whole entry would say (the control),
// then the real Dutch packs: how often one sense is found, and that what's found is always among the word's own senses.
// Usage: node scripts/test-learn-senses.mjs   (exit 0 = pass)
import { packFile, packNames } from "./fixtures/courses.mjs";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sensesIn, sentenceSenses } from "../public/js/study/learn-senses.js";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const check = (name, fn) => {
  try {
    const detail = fn();
    console.log(`ok    ${name}${detail ? `: ${detail}` : ""}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}\n      ${error.message}`);
  }
};
const same = (got, want, what) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};

const NAAR = "to, toward; at; for; like (taste, smell); unpleasant, nasty";
check("naar in \"Tomorrow go we to grandma\" is to, toward; not the whole entry (the control)", () => {
  const got = sensesIn(NAAR, "Tomorrow go we to grandma");
  same(got, ["to, toward"], "naar");
  if (got.join("; ") === NAAR) throw new Error("the whole entry");
});
check("naar meaning nasty: the sense the line has, from the end of the entry", () => same(sensesIn(NAAR, "The weather is nasty"), ["unpleasant, nasty"], "naar"));
check("nothing the line has: no sense (the drawer then says how many it has)", () => same(sensesIn(NAAR, "Can you in that direction point"), [], "naar"));
check("a verb's to drops (to drink: drink), and its English forms count: drinks, drank, are for to be", () => {
  same(sensesIn("to drink", "He drinks the tea"), ["to drink"], "drinks");
  same(sensesIn("to drink", "I drank coffee"), ["to drink"], "drank");
  same(sensesIn("to be; his, its", "Are you again awake so early"), ["to be"], "zijn as are");
  same(sensesIn("to try", "I tried it"), ["to try"], "tried");
  same(sensesIn("to stop, to quit; to put, to stuff (into something)", "Why must we here stop"), ["to stop, to quit"], "stoppen");
});
check("a parenthesis isn't part of the sense: like (taste, smell) is like", () => same(sensesIn(NAAR, "That smells like fish"), ["like (taste, smell)"], "naar as like"));
check("in a sentence, a line word another word's only sense takes isn't this one's too: ze in \"She is happy with her work\" is she (haar has her)", () => {
  const got = sentenceSenses(["she; her; they; them; it (referring to a feminine noun); side", "to be", "happy", "with", "her; hair", "work"], "She is happy with her work");
  same(got[0], ["she"], "ze");
  // The control: alone, both she and her are in the line.
  same(sensesIn("she; her; they; them; it (referring to a feminine noun); side", "She is happy with her work"), ["she", "her"], "ze alone");
});
check("a sense inside a longer one the line also has gives way: thuis in \"Are you at home\" is at home", () => same(sentenceSenses(["at home; home"], "Are you at home because you off are")[0], ["at home"], "thuis"));
check("zijn in \"His dog\" is his, its: the sense the line has, though it isn't the first", () => same(sentenceSenses(["to be; his, its"], "His dog")[0], ["his, its"], "zijn as his"));

check("the Dutch packs: a word of several senses gets one in at least 85 of 100 of its sentences, none in under 8, and only ever its own senses", () => {
  const files = ["path-nl.json", ...packNames().filter((f) => /^words-nl-\d+\.json$/.test(f))];
  const words = {};
  const items = [];
  for (const f of files) {
    const pack = JSON.parse(readFileSync(packFile(f), "utf8"));
    Object.assign(words, pack.words);
    items.push(...pack.items.filter((item) => item.words?.length && item.literal?.length));
  }
  let several = 0;
  let one = 0;
  let none = 0;
  for (const item of items) {
    const literal = item.literal.map(([text]) => text).join(" ");
    const got = sentenceSenses(item.words.map(([, lemma]) => words[lemma] ?? null), literal);
    item.words.forEach(([, lemma], at) => {
      const gloss = words[lemma];
      if (!gloss?.includes(";")) return;
      several++;
      const own = gloss.split(";").map((sense) => sense.trim());
      for (const sense of got[at]) {
        if (!own.includes(sense)) throw new Error(`${lemma}: "${sense}" isn't one of its senses`);
        if (sensesIn(sense, literal).length !== 1) throw new Error(`${lemma}: "${sense}" isn't in "${literal}"`);
      }
      if (got[at].length === 1) one++;
      else if (!got[at].length) none++;
    });
  }
  if (one / several < 0.85) throw new Error(`one sense in ${((one / several) * 100).toFixed(1)}%`);
  if (none / several > 0.08) throw new Error(`none in ${((none / several) * 100).toFixed(1)}%`);
  return `${several} words of several senses in ${items.length} sentences: one in ${((one / several) * 100).toFixed(1)}%, none in ${((none / several) * 100).toFixed(1)}%`;
});

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);

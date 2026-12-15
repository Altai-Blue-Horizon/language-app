// Capitals on word tiles (study/word-tiles.js; Rafael, 14 Dec 2026), on our Italian A1 course (packs/it-a1.json): the first word's tile in
// small letters unless it's a name, in Italian and in the word-for-word English; a sentence built from tiles shown with its capital.
//   node scripts/test-word-tiles.mjs   (exit 0 = pass)
//   PLANT=names  lowers every first word, names too (must fail)
//   PLANT=keep   keeps every capital (must fail)
//   PLANT=marks  answer choices keep their edge marks (must fail)
// Answer choices (choiceText): no edge marks, small letters unless the course writes the word with a capital inside a sentence (Marco, the
// polite Lei) or it's English I; on every gap choice and every English meaning of the course.
import { readFileSync } from "node:fs";
import * as tc from "../public/js/study/word-tiles.js";

const plant = process.env.PLANT;
const lower = (text) => text.charAt(0).toLocaleLowerCase() + text.slice(1);
const choiceText = plant === "marks" ? (text) => text : tc.choiceText;
const firstLower = plant === "names" ? (item) => item.words.map(([text], i) => (i ? text : lower(text))) : plant === "keep" ? (item) => item.words.map(([text]) => text) : tc.firstLower;

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const pack = JSON.parse(readFileSync(new URL("../packs/it-a1.json", import.meta.url), "utf8"));
const phrase = (id) => pack.chunks[id]?.text ?? "";
const byText = (text) => pack.items.find((item) => item.text === text);
const tiles = (text) => firstLower(byText(text), phrase, pack.items);

check("a phrase's first word goes small: Piacere mio, sono Marco.", tiles("Piacere mio, sono Marco.")[0] === "piacere", tiles("Piacere mio, sono Marco.").join(" "));
check("…and a name later in it keeps its capital", tiles("Piacere mio, sono Marco.")[3] === "Marco");
check("a name first keeps its capital: Marco è di Milano.", tiles("Marco è di Milano.")[0] === "Marco", tiles("Marco è di Milano.").join(" "));
const ho = pack.items.find((item) => item.words[0][0] === "Ho");
check("a verb form with no lemma, written small elsewhere, goes small (Ho)", Boolean(ho) && firstLower(ho, phrase, pack.items)[0] === "ho", ho ? firstLower(ho, phrase, pack.items).join(" ") : "no Ho sentence");
const named = new Set();
for (const item of pack.items) {
  const first = firstLower(item, phrase, pack.items)[0];
  if (/^\p{Lu}/u.test(first)) named.add(first.replace(/\W+$/u, ""));
}
const notNames = [...named].filter((word) => pack.items.some((item) => item.words.slice(1).some(([text]) => text.replace(/^\W+|\W+$/gu, "") === word.toLocaleLowerCase())));
check("across the course, only names keep a capital on the first tile", !notNames.length, notNames.join(", "));

const piacere = byText("Piacere mio, sono Marco.");
check("word-for-word English: the first word small (pleasure), I and names kept", tc.literalFirstLower(piacere, phrase, pack.items)[0] === "pleasure" && tc.literalFirstLower(byText("Marco è di Milano."), phrase, pack.items)[0] === "Marco", JSON.stringify(tc.literalFirstLower(piacere, phrase, pack.items)));
const edged = pack.items.flatMap((item) => tc.literalFirstLower(item, phrase, pack.items)).filter((tile) => /^[.,;:!]|[.,;:!]$/u.test(tile));
check("word-for-word English tiles carry no edge comma or full stop, on the whole course", !edged.length && pack.items.some((item) => (item.literal ?? []).some(([text]) => /[.,;:!]$/u.test(text))), edged.slice(0, 6).join(" | "));
check("a built sentence is shown with its capital", tc.withCapital("piacere mio, sono Marco.") === "Piacere mio, sono Marco." && tc.withCapital("¿qué tal?") === "¿Qué tal?");

check("extra words: 3 for short answers, half again plus one, at most 6", tc.extraTiles(1) === 3 && tc.extraTiles(4) === 3 && tc.extraTiles(6) === 4 && tc.extraTiles(9) === 6 && tc.extraTiles(20) === 6);

const itNames = tc.itemNames(pack.items, "text");
const enNames = tc.itemNames(pack.items, "means");
check("choices: Buonasera, becomes buonasera; Marco and the polite Lei keep their capital", choiceText("Buonasera,", itNames) === "buonasera" && choiceText("Marco", itNames) === "Marco" && choiceText("Lei", itNames) === "Lei", [choiceText("Buonasera,", itNames), choiceText("Lei", itNames)].join(" "));
check("English choices: Hi / Bye becomes hi / bye, I am stays; Italian I (the article) goes small", choiceText("Hi / Bye", enNames, { english: true }) === "hi / bye" && choiceText("I am", enNames, { english: true }) === "I am" && choiceText("I", itNames) === "i" && choiceText("come stai?", itNames) === "come stai?");
const marked = pack.items.flatMap((item) => item.gap?.options ?? []).map((option) => choiceText(typeof option === "string" ? option : option.text, itNames)).filter((text) => /^[.,;:!]|[.,;:!]$/.test(text));
check("no gap choice of the course shows an edge mark", !marked.length, marked.slice(0, 5).join(" | "));
const opening = pack.items.flatMap((item) => item.gap?.options ?? []).map((option) => choiceText(typeof option === "string" ? option : option.text, itNames)).filter((text) => /^\p{Lu}/u.test(text) && !itNames.has(text.split(/\s+/)[0].replace(/[^\p{L}'’]+$/u, "").toLocaleLowerCase()));
check("no gap choice keeps a capital that only opens a sentence", !opening.length, opening.slice(0, 5).join(" | "));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

// Builds a draft pack from its written source: node content-drafts/italian/tools/build.mjs it-a2
// Reads source/<pack>/*.txt (one file per unit, in order; the way they are written is in source/README.md) and writes
// packs/<pack>.json, extras/<pack>.json (what the exercise ladder needs and the pack format has no field for) and the
// level's units into courses/it.json. Prints every problem it finds; exit 1 when a word isn't known or comes too early.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bare, enBase, ing, pastEn, verbForms, pluralEn, nounForms, adjectiveForms, isVerb, shortGloss } from "./italian.mjs";
import { maker } from "./choices.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const draft = join(here, "..");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const packId = process.argv[2];
const LEVELS = ["it-a1", "it-a2", "it-b1"];
const meta = read(join(draft, "source", packId, "pack.json"));
const earlierPacks = (packId === "it-a1" ? ["it-a1"] : LEVELS.slice(0, LEVELS.indexOf(packId))).map((id) => (id === "it-a1" && (packId === "it-a1" || !existsSync(join(draft, "packs/it-a1.json"))) ? read(join(root, "packs/it-a1.json")) : read(join(draft, "packs", `${id}.json`))));

const problems = [];
const notes = [];
const problem = (at, text) => problems.push(`${at}: ${text}`);
const note = (at, text) => notes.push(`${at}: ${text}`);

// ---- What the learner knows: forms → readings ({ form, lemma, tense, gloss, plain }) -------------------------------------------------
const readings = new Map();
const addReading = (r) => {
  const key = r.form.toLocaleLowerCase();
  if (!readings.has(key)) readings.set(key, []);
  const list = readings.get(key);
  if (!list.some((x) => x.lemma === r.lemma && x.tense === r.tense && x.person === r.person)) list.push(r);
};
const kindOf = new Map(); // lemma → "verb" | "noun" | "adjective" | "other"
const glossOf = new Map();
const again = new Map(); // a known word taught again in B1 as something else (vicino: near, then neighbour)
const seenForms = new Map(); // form → lemma, as sentences wrote it so far
const firstCount = new Map(); // form → Map(lemma → count) in earlier packs
const literalOf = new Map();
// The sense A2 and B1 sentences mean, where A1's line for the word would mislead
const SENSE = { documento: "document", documenti: "documents", scatola: "box", scatole: "boxes", nave: "ship", navi: "ships", dolce: "sweet", dolci: "sweet", meno: "less", verso: "towards", aperto: "open", aperta: "open", aperti: "open", aperte: "open", pulito: "clean", pulita: "clean", pulite: "clean", puliti: "clean", divertente: "funny", divertenti: "funny", impiegati: "employees", attrice: "actress", "l'attrice": "the actress", "un'attrice": "an actress", perché: "why", via: "away", pronto: "ready", pronta: "ready", invitati: "guests" };
const PLACE = { Italia: "Italy", Roma: "Rome", Milano: "Milan", Torino: "Turin", Firenze: "Florence", Venezia: "Venice", Napoli: "Naples", Genova: "Genoa", Sardegna: "Sardinia", Sicilia: "Sicily", Irlanda: "Ireland", Svizzera: "Switzerland", Londra: "London", Europa: "Europe", Dublino: "Dublin" }; // form → Map(gloss → count)
const chunkText = new Map(); // id → { tokens, text, en }
const knownLemmas = new Set();
const countUp = (map, key, value) => { if (!map.has(key)) map.set(key, new Map()); const m = map.get(key); m.set(value, (m.get(value) ?? 0) + 1); };
const top = (m) => (m ? [...m.entries()].sort((a, b) => b[1] - a[1])[0][0] : undefined);

const genderOf = new Map(Object.entries({ insegnante: null, uovo: null }));
const FEM = new Set("acqua insalata ora estate università età arancia informazione isola idea uva email edicola andata".split(" "));
const teach = (lemma, gloss, { article, forms = [] } = {}) => {
  if (!glossOf.has(lemma)) glossOf.set(lemma, gloss);
  const g = glossOf.get(lemma);
  const kind = isVerb(lemma, g) ? "verb" : article ? "noun" : /[oe]$|ista$/.test(lemma) && (forms.length > 1 || kindOf.get(lemma) === "adjective") ? "adjective" : kindOf.get(lemma) ?? "other";
  if (!kindOf.has(lemma) || kindOf.get(lemma) === "other") kindOf.set(lemma, kind);
  knownLemmas.add(lemma);
  if (article && !genderOf.has(lemma)) genderOf.set(lemma, /f$/.test(article) || /^(la|le)$/.test(article) || (article === "l'" && FEM.has(lemma)) ? "f" : "m");
  const made = kind === "verb" ? verbForms(lemma, g) : kind === "noun" ? nounForms(lemma, g) : kind === "adjective" ? adjectiveForms(lemma, g) : [{ form: lemma, lemma, tense: "other", gloss: shortGloss(g), plain: shortGloss(g) }];
  made.forEach(addReading);
  if (kind === "noun" && forms.length > 1 && forms[1].endsWith("a")) adjectiveForms(lemma, g).filter((r) => r.tense === "adjective").forEach((r) => addReading({ ...r, tense: "noun", gloss: /[ie]$/.test(r.form) && !lemma.endsWith("e") ? nounForms(lemma, g).at(-1).gloss : shortGloss(g) }));
  if (kind === "noun" && forms.length > 1 && !lemma.startsWith(forms[1].slice(0, -1))) nounForms(forms[1], g).forEach((r) => addReading({ ...r, lemma }));
  else if (kind === "noun" && forms.length > 1 && forms[1].endsWith("a")) nounForms(forms[1], g).filter((r) => r.joined).forEach((r) => addReading({ ...r, lemma }));
  const many = kind === "noun" && /^(i|gli|le)$/.test(article ?? "");
  for (const f of forms) if (many && !(readings.get(f.toLocaleLowerCase()) ?? []).some((r) => r.lemma === lemma)) addReading({ form: f, lemma, tense: "noun", number: "p", gloss: pluralEn(shortGloss(g)), plain: pluralEn(shortGloss(g)) });
  for (const f of forms) if (!(readings.get(f.toLocaleLowerCase()) ?? []).some((r) => r.lemma === lemma)) addReading({ form: f, lemma, tense: kind === "verb" ? "present" : kind, gloss: shortGloss(g), plain: shortGloss(g) });
};
const tokensOf = (text) => text.split(/\s+/).map(bare).filter(Boolean);
const teachChunk = (id, chunk) => {
  const tokens = tokensOf(chunk.text);
  // "avere fame": any form of avere opens it
  const verb = tokens.length > 1 && /(are|ere|ire|rsi)$/.test(tokens[0]) && /^to /.test(chunk.en) ? new Map(verbForms(tokens[0], chunk.en).filter((r) => !r.clitic).map((r) => [r.form, r])) : null;
  chunkText.set(id, { tokens, verb, question: /\?\s*$/.test(chunk.text), en: chunk.en });
};

const ADJ = new Set("facile difficile interessante grande giovane gentile verde divertente intelligente felice triste forte uguale elegante pesante dolce vegetariano frizzante naturale piccante veloce arancione marrone giapponese cinese inglese irlandese francese minore maggiore importante".split(" "));
for (const pack of earlierPacks) {
  for (const l of pack.lessons) for (const w of l.words) {
    if (ADJ.has(w.lemma) && !w.article) kindOf.set(w.lemma, "adjective");
    teach(w.lemma, pack.words[w.lemma] ?? w.means, w);
  }
  for (const [id, c] of Object.entries(pack.chunks)) teachChunk(id, c);
  for (const item of pack.items) {
    for (const [text, lemma] of item.words) if (lemma) { countUp(firstCount, bare(text), lemma); seenForms.set(bare(text), lemma); }
    if (item.literal.length === item.words.length) item.words.forEach(([text, lemma], i) => lemma && countUp(literalOf, `${bare(text)}|${lemma}`, item.literal[i][0].replace(/[.,!?…:;"]+$/u, "").replace(/^"/, "")));
  }
}
for (const [l, fs, g] of [["mio", "mio mia miei mie", "my"], ["tuo", "tuo tua tuoi tue", "your"], ["suo", "suo sua suoi sue", "his/her"], ["nostro", "nostro nostra nostri nostre", "our"], ["vostro", "vostro vostra vostri vostre", "your"]]) for (const f of fs.split(" ")) addReading({ form: f, lemma: l, tense: "other", gloss: g, plain: g });
const earlierSentences = new Set(earlierPacks.flatMap((p) => p.items.map((i) => i.text.toLocaleLowerCase())));
const NAMES = new Set(meta.names);

for (const [f, gloss, person] of [["c'era", "there was", 2], ["c'erano", "there were", 5], ["com'era", "how was", 2], ["com'erano", "how were", 5], ["dov'era", "where was", 2], ["dov'erano", "where were", 5], ["cos'era", "what was", 2], ["cos'è", "what is", 2], ["dov'è", "where is", 2], ["com'è", "how is", 2], ["quant'è", "how much is", 2]]) addReading({ form: f, lemma: "essere", tense: f.endsWith("è") ? "present" : "imperfect", person: null, gloss, plain: gloss });

for (const f of ["troppa", "troppi", "troppe"]) addReading({ form: f, lemma: "troppo", tense: "other", gloss: "too many", plain: "too many" });
addReading({ form: "fra", lemma: "tra", tense: "other", gloss: "in", plain: "in" });
addReading({ form: "quali", lemma: "quale", tense: "other", gloss: "which", plain: "which" });
if (packId === "it-b1") for (const [form, lemma, gloss] of [["ce", "ci", "to us"], ["ve", "vi", "to you"]]) addReading({ form, lemma, tense: "other", gloss, plain: gloss });
addReading({ form: "mal", lemma: "male", tense: "other", gloss: "ache", plain: "ache" });

// ---- The order grammar is met in: a tense or form may be used only from its unit on ---------------------------------------------------
const gates = meta.gates ?? {}; // tense → unit id
const openTenses = new Set(meta.open ?? []);

// ---- Reading the source ---------------------------------------------------------------------------------------------------------------
const DETERMINERS = new Set("il lo la i gli le un uno una mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre vostro vostra vostri vostre questo questa questi queste quel quello quella quei quegli quelle del dello della dei degli delle al allo alla ai agli alle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle dal dallo dalla dai dagli dalle ogni qualche nessuno nessuna nessun di in senza altro altra altri altre due tre molti molte tanti tante primo prima quale quali che loro con a per bel bell bello bella buon buona buono gran grande nuovo nuova solito vecchio vecchia".split(" "));
const ARTICULATED = new Map();
for (const [p, en] of [["del dello della dei degli delle dell'", "of the"], ["al allo alla ai agli alle all'", "to the"], ["nel nello nella nei negli nelle nell'", "in the"], ["sul sullo sulla sui sugli sulle sull'", "on the"], ["dal dallo dalla dai dagli dalle dall'", "from the"]]) for (const f of p.split(" ")) ARTICULATED.set(f, { form: f, lemma: { of: "di", to: "a", in: "in", on: "su", from: "da" }[en.split(" ")[0]], tense: "other", gloss: en, plain: en });
const MOOD = new Set("sperare credere pensare sembrare parere augurarsi volere preferire temere dubitare importante meglio peggio giusto ingiusto possibile impossibile probabile improbabile necessario indispensabile inutile strano normale bisogna prima contento felice ora peccato utile bello".split(" "));
const MOOD_PHRASE = new Set(["peccato-che", "che-peccato", "a-patto-che", "mi-auguro", "e-ora-che", "avere-l-impressione", "prima-che"]);
const CLITICS = { mi: "me", ti: "you", lo: "it", la: "it", li: "them", le: "them", ci: "us", vi: "you", gli: "to him", ne: "of it", si: "oneself" };
const REFLEXIVE = { mi: "myself", ti: "yourself", si: "himself/herself", ci: "ourselves", vi: "yourselves" };

// Closer word-for-word lines ("I have begun to run", not "to to run"): rules made for B1
const SUBJ = ["I ", "you ", "he/she ", "we ", "you ", "they "];
const BETTER = true;
// word-for-word lines put right by hand: "the sentence's opening words | word=gloss ; word=gloss"
const mendedPath = join(draft, "source", packId, "literal.md");
const MENDED = new Map((existsSync(mendedPath) ? readFileSync(mendedPath, "utf8") : "").split("\n").filter((l) => l.includes(" | ")).map((l) => { const [start, list] = l.split(" | "); return [start.trim(), { list: list.split(" ; ").map((x) => x.split("=").map((y) => y.trim())) }]; }));
const thirdEn = (v) => (/(s|sh|ch|x|o)$/.test(v) ? `${v}es` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ies` : `${v}s`);
/** The word-for-word line, read once more as a whole: what one word alone can't know. */
function closer(tokens, b, en, readings) {
  const is = (t, ...l) => l.includes(t?.lemma);
  tokens.forEach((t, i) => {
    if (t.name || t.gloss === undefined) return;
    const before = tokens[i - 1], w = b[i];
    // another sense of the word, where the English sentence says that one
    if (t.lemma && !t.chunk && !t.own && glossOf.has(t.lemma) && en && !["essere", "avere", "fare", "lo", "il", "mai", "molto", "anche", "niente", "nessuno", "troppo", "poco", "suo", "a", "di", "in", "che", "come", "questo", "quello", "dovere", "potere", "volere", "piacere", "uno", "si"].includes(t.lemma) && !CLITICS[w]) {
      const stem = (x) => x.toLowerCase().replace(/^to /, "").split(" ")[0].replace(/(ied|ies|y)$/, "i").replace(/(e?s|e?d|ing|e)$/, "");
      const saidIn = en.toLowerCase().split(/[^a-z'’]+/).filter(Boolean).map(stem);
      const now = t.gloss.split(" ").map(stem);
      if (!now.some((x) => x.length > 2 && saidIn.includes(x))) {
        const g = glossOf.get(t.lemma).replace(/\([^)]*\)/g, "");
        const other = g.split(/[;,]| or /).map((x) => x.trim()).filter(Boolean).find((x) => saidIn.includes(stem(x)) && stem(x).length > 2 && x.replace(/^to /, "").split(" ").length < 4 && !/one|some|^(to )?have$/.test(x));
        if (other) {
          const base = other.replace(/^to /, "");
          if (t.person !== undefined || ["infinitive", "participle", "gerund"].includes(t.tense)) {
            const r = verbForms(t.lemma, `to ${base}`).find((x) => x.form === w && x.tense === t.tense && x.person === t.person);
            if (r) t.gloss = t.gloss.startsWith(SUBJ[t.person] ?? "#") ? r.gloss : r.plain;
          } else {
            const said = t.number === "p" ? pluralEn(base) : base;
            const led = /^(l'|un'|dell'|all'|nell'|sull'|dall'|quest'|quell'|d'|mezz')/.test(w) && /^((?:of|to|in|on|from|at|by)? ?(?:the|a|an|this|that|of|half an?)) /.exec(t.gloss);
            t.gloss = led ? `${led[1]} ${said}` : said;
          }
        }
      }
    }
    if (t.tense === "infinitive" && !t.chunk && /^to /.test(t.gloss) && before) {
      const base = t.gloss.slice(3).replace(/ oneself\b/, t.lemma.endsWith("rsi") ? "" : " oneself");
      const said = before.chunk ? (before.said ?? chunkText.get(before.chunk)?.en ?? "") : before.gloss ?? "";
      const glued = /[.,!?:;]$/.test(before.text);
      if (["non"].includes(b[i - 1]) || REFLEXIVE[b[i - 1]] && b[i - 2] === "non") { const n = tokens[b[i - 1] === "non" ? i - 1 : i - 2]; n.gloss = "don't"; t.gloss = base; }
      else if (before.chunk && /\bto$/.test(said)) t.gloss = base;
      else if (is(before, "dovere") && /\bhave( to)?$/.test(before.gloss)) { before.gloss = before.gloss.replace(/ to$/, ""); t.gloss = `to ${base}`; }
      else if (glued) t.gloss = `to ${base}`;
      else if (["di", "senza"].includes(b[i - 1]) || /\b(of|without)$/.test(said)) t.gloss = ing(base);
      else if (["a", "ad"].includes(b[i - 1])) { t.gloss = base; before.gloss = "to"; }
      else if (b[i - 1] === "per") { before.gloss = "in order"; t.gloss = `to ${base}`; }
      else if (/\b(to|can|could|must|should|will|would|let's)$/.test(said) || is(before, "potere", "dovere")) t.gloss = base;
      else t.gloss = `to ${base}`;
    }
    if (t.lemma?.endsWith("rsi") && !t.chunk) t.gloss = t.gloss.replace(/ oneself\b/, "");
    if (t.tense === "participle") {
      const aux = tokens.slice(Math.max(0, i - 3), i).some((x) => x.lemma === "essere");
      if (aux && /^been /.test(t.gloss)) t.gloss = t.gloss.slice(5);
      if (t.lemma?.endsWith("rsi")) for (let k = i - 1; k >= Math.max(0, i - 4); k--) if (REFLEXIVE[b[k]] && !tokens[k].chunk && is(tokens[k + 1], "essere")) tokens[k].gloss = REFLEXIVE[b[k]];
    }
    const girls = { ragazza: "girl", ragazze: "girls", figlia: "daughter", figlie: "daughters", nonne: "grandmothers", amiche: "friends", bambine: "little girls", cugina: "cousin" }[w];
    if (girls) t.gloss = girls;
    if (w === "si" && !t.chunk) {
      const next = tokens[i + 1];
      if (next?.person === 5 && next.lemma?.endsWith("rsi") || b[i + 1] === "sono") t.gloss = /each other/.test(en) ? "each other" : "themselves";
    }
    if (["ci", "vi", "si"].includes(w) && !t.chunk && /each other|one another/.test(en) && tokens[i + 1] && !/rsi$/.test(tokens[i + 1].lemma ?? "")) t.gloss = "each other";
    if (["dei", "degli", "delle", "dell'"].includes(w) && ["noun", "adjective", "infinitive"].includes(before?.tense) && !/[.,!?:;]$/.test(before.text)) t.gloss = "of the";
    if (t.lemma === "suo" && en) {
      const her = /\b(her|hers)\b/i.test(en), his = /\bhis\b/i.test(en), its = /\bits\b/i.test(en), their = /\btheir\b/i.test(en);
      if (/^Su/.test(t.text) && i > 0) t.gloss = "your";
      else if (her && !his) t.gloss = "her"; else if (its && !his) t.gloss = "its"; else if (his && !her) t.gloss = "his"; else if (their) t.gloss = "their"; else t.gloss = /his/.test(t.gloss) ? "his/her" : t.gloss;
    }
    if (w === "sono" && t.lemma === "essere") t.gloss = /\bI\b|\bme\b/i.test(en) && !["loro", "ci"].includes(b[i - 1]) && !/[ie]$/.test(b[i + 1]?.replace(/^(molto|più|sempre|già|stati|state)$/, "i") === "i" ? b[i + 2] ?? "" : b[i + 1] ?? "") ? "I am" : "are";
    if (/^da(l|llo|lla|i|gli|lle|ll'.*)$/.test(w)) t.gloss = t.gloss.replace("to the (home of)", "from the");
    if (["prima"].includes(w) && /^(delle|degli|dello)$/.test(b[i + 1] ?? "")) t.gloss = "before";
    if (w === "niente" && !t.chunk) t.gloss = b.slice(0, i).includes("non") ? "anything" : "nothing";
    if (["tra", "fra"].includes(w) && /\bbetween\b/i.test(en)) t.gloss = "between";
    if (["tra", "fra"].includes(w) && /\bamong\b/i.test(en)) t.gloss = "among";
    if (w === "di" && tokens.slice(0, i).some((x) => ["più", "meno"].includes(bare(x.text))) && /\bthan\b/.test(en)) t.gloss = "than";
    if (["posto", "posti"].includes(w) && /\bplaces?\b/.test(en)) t.gloss = w === "posti" ? "places" : "place";
    if (["che"].includes(w) && i === 0 && /^what an? /i.test(en)) t.gloss = "what a";
    if (w === "la" && t.lemma === "lo" && /^La/.test(t.text) && /\byou\b/i.test(en)) t.gloss = "you";
    if (w === "le" && (t.lemma === "lo" || t.lemma === "gli") && /^Le/.test(t.text) && /\byou\b/i.test(en)) t.gloss = "to you";
    if (w === "ci" && !t.chunk && t.gloss !== "each other" && !tokens[i + 1]?.lemma?.endsWith("rsi") && t.gloss !== "ourselves" && /\bus\b|\bour\b/i.test(en) && !/\bthere\b/.test(en)) t.gloss = "us";
    if (["mi", "ti"].includes(w) && !t.chunk && t.gloss === REFLEXIVE[w] && tokens[i + 1]?.tense && !tokens[i + 1].lemma?.endsWith("rsi") && tokens[i + 1].lemma !== "essere") t.gloss = CLITICS[w];
    if (w === "venti") t.gloss = "twenty";
    if (t.gloss === "piece of news" || t.gloss === "pieces of news") t.gloss = "news";
    if (t.number === "sp" && t.tense === "noun" && !t.joined) { const many = pluralEn(t.gloss); if (many !== t.gloss && new RegExp(`\\b${many}\\b`, "i").test(en)) t.gloss = many; }
    // which English preposition the sentence itself uses before the next word
    if (["a", "ad", "da", "di", "in", "per"].includes(w) || ARTICULATED.has(w) && !(t.gloss ?? "").startsWith("some")) {
      const root = /^a/.test(w) ? "a" : /^da/.test(w) ? "da" : /^(d|del)/.test(w) ? "di" : /^(in|n)/.test(w) ? "in" : /^su/.test(w) ? "su" : w === "per" ? "per" : null;
      const can = { a: ["at", "to", "in", "on"], da: ["from", "by", "for", "since", "at"], di: ["of", "from", "about", "by"], in: ["in", "to", "on", "by", "at"], su: ["on", "about"], per: ["for", "because of", "through", "by"] }[root];
      const ahead = tokens.slice(i + 1, i + 4).filter((x) => !["lo", "il", "uno"].includes(x.lemma) && !(x.lemma ?? "").match(/^(mio|tuo|suo|nostro|vostro)$/));
      const key = ahead[0] && (ahead[0].gloss || (ahead[0].name ? ahead[0].text.replace(/[.,!?]+$/, "") : ""));
      if (can && key && tokens[i + 1]?.tense !== "infinitive") {
        const word = (Object.hasOwn(PLACE, key) ? PLACE[key] : key).split(" ").at(-1).replace(/[^\w']/g, "");
        const m = word.length > 1 && new RegExp(`\\b(because of|at|to|in|on|from|by|for|since|of|about|through)\\s+(?:(?:the|a|an|my|your|his|her|its|our|their|this|that)\\s+)?${word}`, "i").exec(en);
        if (m && can.includes(m[1].toLowerCase())) t.gloss = m[1].toLowerCase() + (/ the$/.test(t.gloss) || (ARTICULATED.has(w) && root !== null && w !== root) ? " the" : "");
      }
    }
    // how things were: "he lived", "she was sleeping", and "used to" only where the sentence says so
    if (t.tense === "imperfect" && /used to /.test(t.gloss) && !/used to|would /.test(en)) {
      const base = t.gloss.replace(/^.*used to /, "");
      const subj = /^(I|you|he\/she|he|she|it|we|they) /.exec(t.gloss)?.[1];
      const doing = new RegExp(`\\b${ing(base).split(" ")[0]}\\b`).test(en);
      const was = [0, 2].includes(t.person) ? "was" : "were";
      t.gloss = `${subj ? `${subj} ` : ""}${doing ? `${was} ${ing(base)}` : pastEn(base)}`;
    }
    if (w === "non" && i > 0 && ["di", "per"].includes(b[i - 1]) && tokens[i + 1]?.tense === "infinitive") { t.gloss = "not"; tokens[i + 1].gloss = ing((enBase(`to ${tokens[i + 1].gloss.replace(/^to /, "")}`) ?? tokens[i + 1].gloss)); tokens[i + 1].kept = true; }
    if (/^they /.test(t.gloss) && !/\bthey\b/i.test(en)) t.gloss = t.gloss.slice(5);
    if (b[i - 1] === "si" && tokens[i - 1].gloss === "one" && [2, 5].includes(t.person)) {
      const one = (readings.get(w) ?? []).find((r) => r.lemma === t.lemma && r.tense === t.tense && r.person === t.person);
      const base = enBase(glossOf.get(t.lemma) ?? "");
      if (t.tense === "present" && base && one) t.gloss = verbForms(t.lemma, `to ${t.gloss.replace(/^(he\/she|they|it|she|he) /, "").replace(/(es|s)$/, (x) => t.person === 2 ? x : x)}`).find(() => false) ?? (t.person === 5 && /^\w+/.test(t.gloss) ? t.gloss.replace(/^(they )?(\w+)/, (_, __, v) => thirdEn(v)) : t.gloss.replace(/^(he\/she|it|she|he) /, ""));
      else t.gloss = t.gloss.replace(/^(he\/she|it|she|he|they) /, "");
    }
    if (["cosa", "chi", "che", "quanto", "come"].includes(b[i - 1]) && /^he\/she /.test(t.gloss) && !/\b(he|she)\b/i.test(en)) t.gloss = t.gloss.slice(7);
    // its subject stands before it, with "non" or a pronoun between
    if (/^he\/she /.test(t.gloss)) {
      let k = i - 1;
      while (k >= 0 && (CLITICS[b[k]] || ["non", "me", "te", "ce", "ve", "glielo", "gliela", "gliene", "sempre", "già", "ancora", "anche"].includes(b[k]) || REFLEXIVE[b[k]] || tokens[k].tense === "adjective" && k > 0 && tokens[k - 1].tense === "noun") && tokens[k].tense !== "noun") k--;
      if (k < i - 1 && k >= 0 && !/[.,!?:;]$/.test(tokens[k].text) && (tokens[k].name || tokens[k].tense === "noun" || ["qualcuno", "nessuno", "ognuno", "che", "chi", "questo", "tutto"].includes(b[k]))) t.gloss = t.gloss.slice(7);
      else if (!/\b(he|she|it|you|him|her|his)\b/i.test(en)) t.gloss = t.gloss.slice(7);
      else if (/^It\b|, it\b/.test(en) && !/\b(he|she)\b/i.test(en)) t.gloss = t.gloss.replace(/^he\/she/, "it");
      else if (/\bshe\b/i.test(en) && !/\bhe\b/i.test(en)) t.gloss = t.gloss.replace(/^he\/she/, "she");
      else if (/\bhe\b/i.test(en) && !/\bshe\b/i.test(en)) t.gloss = t.gloss.replace(/^he\/she/, "he");
    }
  });
  const mend = [...MENDED.entries()].find(([start]) => tokens.map((t) => t.text).join(" ").startsWith(start));
  if (mend) { mend[1].used = true; for (const [word, gloss] of mend[1].list) { const k = tokens.findIndex((t, n) => b[n] === word && !t.mended); if (k < 0) problem("literal.txt", `${mend[0]}: no "${word}"`); else Object.assign(tokens[k], tokens[k].chunk ? { said: gloss } : { own: gloss }, { mended: true }); } }
  tokens.forEach((t) => { if (t.own) t.gloss = t.own; });
  for (let i = 1; i < tokens.length; i++) if (tokens[i].gloss && !tokens[i].own && /\bto$/.test(tokens[i - 1].gloss ?? "") && /^to /.test(tokens[i].gloss)) tokens[i].gloss = tokens[i].gloss.slice(3);
}

/** One written sentence → its words, phrases and literal line. at: for messages; unit: for the order of grammar. */
function parse(source, at, en = "") {
  let text = source.trim();
  const notChunk = new Set();
  text = text.replace(/\s!([a-z0-9à-ù-]+)/gu, (_, id) => (notChunk.add(id), ""));
  // tokens, with [several words]phrase-id and word{lemma|gloss}
  const tokens = [];
  const chunks = [];
  const re = /\[([^\]|]+)(?:\|([^\]]+))?\]([\p{Ll}\p{N}-]+)([.,!?…:;]*)|(\S+?)\{([^}|]*)(?:\|([^}]*))?\}([.,!?…:;"]*)|(\S+)/gu;
  for (const m of text.matchAll(re)) {
    const [, phrase, said, id, after, word, lemma, gloss, end, plain] = m;
    if (phrase !== undefined) {
      if (!chunkText.has(id)) problem(at, `the phrase ${id} isn't taught`);
      const parts = phrase.split(/\s+/);
      parts[parts.length - 1] += after;
      parts.forEach((t, i) => tokens.push({ text: t, chunk: id, head: i === 0, lemma: null, said }));
      chunks.push(id);
    } else if (word !== undefined) tokens.push({ text: word + end, lemma: lemma === "-" ? null : lemma || undefined, gloss, fixed: lemma === "-", own: gloss });
    else tokens.push({ text: plain });
  }
  const b = tokens.map((t) => bare(t.text));
  // known phrases, longest first
  const byLength = [...chunkText.entries()].filter(([id]) => !notChunk.has(id)).sort((x, y) => y[1].tokens.length - x[1].tokens.length);
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].chunk || tokens[i].lemma || tokens[i].fixed) continue;
    for (const [id, c] of byLength) {
      const n = c.tokens.length;
      if (!n || i + n > tokens.length || !c.tokens.every((t, k) => (t === b[i + k] || (k === 0 && (c.verb?.has(b[i]) || (n > 1 && /^(l'|un'|dell'|all'|nell'|sull'|dall')/.test(b[i]) && b[i].replace(/^[^']+'/, "") === t))) || (k > 0 && k === n - 1 && ARTICULATED.get(b[i + k])?.lemma === t)) && !tokens[i + k].chunk && tokens[i + k].lemma === undefined)) continue;
      if (BETTER && id === "per-questo" && (readings.get(b[i + n]) ?? []).some((r) => r.tense === "noun")) continue;
      if (id === "pronto" && !/\?/.test(tokens[i].text)) continue;
      if (c.question && n > 1 && !/\?/.test(tokens[i + n - 1].text) && !(n > 2 && /\?\s*$/.test(text))) continue;
      if (tokens.slice(i, i + n - 1).some((t) => /[.,!?:;]$/.test(t.text) && !/,$/.test(t.text))) continue;
      for (let k = 0; k < n; k++) Object.assign(tokens[i + k], { chunk: id, head: k === 0, lemma: null, said: id === "fino-a" && b[i + 1] !== "a" ? "as far as the" : c.verb && b[i] !== c.tokens[0] ? (b[i] === "sono" && !/i$/.test(b[i - 1] ?? "") ? c.verb.get(b[i]).gloss.replace(/^they (are )?/, (_, x) => `I ${x ? "am " : ""}`) : c.verb.get(b[i]).gloss) : undefined });
      chunks.push(id);
      break;
    }
  }
  const isName = (t) => NAMES.has(bare(t).replace(/^./, (c) => c.toLocaleUpperCase())) && /^["(]?\p{Lu}/u.test(t);
  const tenses = [];
  tokens.forEach((t, i) => {
    if (t.chunk || t.fixed) return;
    if (t.lemma === undefined && isName(t.text)) { t.lemma = null; t.name = true; return; }
    const nameAfter = /^(l'|d'|dell'|all'|dall'|nell'|sull')(\p{Lu}.*)$/iu.exec(t.text);
    if (t.lemma === undefined && nameAfter && isName(nameAfter[2])) { t.lemma = null; t.name = true; return; }
    if (b[i] === "fino" && t.lemma === undefined) { t.lemma = null; t.chunk = "fino-a"; t.head = true; t.said = "as far as"; chunks.push("fino-a"); return; }
    if (/^(oh|ah|eh|beh|mmm|ehm|uhm|uffa|wow)$/.test(b[i])) { t.lemma = null; t.fixed = true; return; }
    if (/^\d/.test(t.text)) { t.lemma = null; t.gloss ??= t.text.replace(/[.,!?]+$/, ""); return; }
    const all = readings.get(b[i]) ?? [];
    let options = t.lemma ? all.filter((r) => r.lemma === t.lemma) : all;
    if (t.lemma && !options.length) {
      if (!knownLemmas.has(t.lemma)) problem(at, `"${t.text}" → ${t.lemma} isn't taught`);
      options = [{ form: b[i], lemma: t.lemma, tense: "other", gloss: t.gloss ?? shortGloss(glossOf.get(t.lemma) ?? ""), plain: t.gloss ?? shortGloss(glossOf.get(t.lemma) ?? "") }];
    }
    const before = b[i - 1];
    const next = readings.get(b[i + 1]) ?? [];
    const finite = (r) => ["present", "imperfect", "future", "conditional", "polite", "subjunctive"].includes(r.tense);
    const nextVerb = next.some((r) => finite(r)) && !next.some((r) => r.tense === "noun" && !next.some((x) => x.tense !== "noun" && finite(x) && (b[i] === "lo" || b[i] === "mi" || b[i] === "ti")));
    const nextPron = ["lo", "la", "li", "le", "ne"].includes(b[i + 1]);
    if (!t.lemma && CLITICS[b[i]] && options.length > 1 || (!t.lemma && ["lo", "la", "li", "le", "gli"].includes(b[i]))) {
      const nounNext = BETTER && next.some((r) => r.tense === "noun" && !r.joined) && !["non", "me", "te", "ce", "ve", "io", "tu", "noi", "chi", "se"].includes(before) && !["l'ho"].includes(b[i + 1]) && !/^(è|ha|sono)$/.test(b[i + 1]);
      const asPronoun = (nextVerb || nextPron) && !nounNext && !/[.,!?]$/.test(t.text);
      const want = asPronoun ? (b[i] === "le" && t.gloss?.startsWith("to") ? "gli" : ["lo", "la", "li", "le"].includes(b[i]) ? "lo" : b[i] === "gli" ? "gli" : null) : "il";
      const found = options.filter((r) => r.lemma === want);
      if (found.length) options = found;
      if (asPronoun) t.gloss ??= b[i] === "li" || b[i] === "le" ? "them" : b[i] === "gli" ? "to him" : CLITICS[b[i]];
    }
    if (!t.lemma && ARTICULATED.has(b[i]) && !(BETTER && b[i] === "dai" && ["mi", "ti", "ci", "gli", "le", "me", "non", "tu"].includes(before)) && i < tokens.length - 1 && !/[.,!?]$/.test(t.text)) options = [ARTICULATED.get(b[i])];
    if (!options.length && earlierPacks.length) {
      const known = top(firstCount.get(b[i]));
      if (known) options = [{ form: b[i], lemma: known, tense: "other", gloss: top(literalOf.get(`${b[i]}|${known}`)) ?? shortGloss(glossOf.get(known) ?? ""), plain: undefined }];
    }
    const joined = !options.length && /^(l'|un'|dell'|all'|nell'|sull'|dall'|d'|quest'|quell')(.+)$/.exec(b[i]);
    if (joined) options = (readings.get(joined[2]) ?? []).filter((x) => !x.joined && x.tense !== "noun").map((x) => ({ ...x, joined: joined[1], gloss: `${{ "l'": "the", "un'": "a", "dell'": "of the", "all'": "to the", "nell'": "in the", "sull'": "on the", "dall'": "from the", "d'": "of", "quest'": "this", "quell'": "that" }[joined[1]]} ${x.gloss}` }));
    if (!options.length) { problem(at, `"${t.text}" isn't a form of any word taught`); t.lemma = null; return; }
    // several readings: a noun after a determiner, else a verb; a tense whose unit has come; else what earlier sentences did
    const allowed = options.filter((x) => openTenses.has(x.tense) || firstCount.get(b[i])?.has(x.lemma));
    if (allowed.length) options = allowed;
    // a reflexive verb where its own pronoun stands before it, the plain verb elsewhere
    const own = { mi: 0, ti: 1, si: 2, ci: 3, vi: 4 }[before];
    const withPronoun = options.filter((x) => x.lemma.endsWith("rsi") && (x.person === own || (before === "si" && x.person === 5) || x.tense === "participle" || x.clitic === undefined && x.person === null));
    const reflexiveHere = own !== undefined || ["sono", "sei", "è", "siamo", "siete"].includes(before) && Object.hasOwn(REFLEXIVE, b[i - 2] ?? "");
    if (reflexiveHere && withPronoun.length) options = withPronoun;
    else if (!reflexiveHere && options.some((x) => !x.lemma.endsWith("rsi"))) options = options.filter((x) => !x.lemma.endsWith("rsi"));
    let r = options[0];
    if (options.length > 1) {
      const nouns = options.filter((x) => x.tense === "noun" || x.tense === "adjective");
      const verbs = options.filter(finite);
      const aux = /^(ho|hai|ha|abbiamo|avete|hanno|sono|sei|è|siamo|siete|avevo|aveva|avevano|avevi|era|ero|erano|avere|essere|già|mai|ancora|sempre|appena|stato|stata|stati|state)$/.test(before ?? "");
      const parts = options.filter((x) => x.tense === "participle");
      const usual = top(firstCount.get(b[i]));
      if (parts.length && aux) r = parts[0];
      else if (nouns.length && DETERMINERS.has(before)) r = nouns[0];
      else if (verbs.length && nouns.length) r = verbs.find((x) => x.lemma === usual) ?? nouns.find((x) => x.lemma === usual) ?? verbs[0];
      else r = options.find((x) => x.lemma === usual && finite(x)) ?? options.find((x) => x.lemma === usual) ?? options[0];
      if (tokens[i - 1]?.lemma === "essere" && nouns.some((x) => x.tense === "adjective") && !parts.length) r = nouns.find((x) => x.tense === "adjective");
      if (["chi", "ognuno", "qualcuno", "nessuno"].includes(before) && verbs.some((x) => x.person === 2 && x.tense === "present")) r = verbs.find((x) => x.person === 2 && x.tense === "present");
      const subject = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 }[before] ?? (i > 0 && (tokens[i - 1].name || tokens[i - 1].tense === "noun") && !/[.,!?:;]$/.test(tokens[i - 1].text) ? 2 : undefined);
      const verbNext = i > 0 && (tokens[i - 1].name || tokens[i - 1].tense === "noun") && !/[.,!?:;]$/.test(tokens[i - 1].text) ? verbs.find((x) => x.person === 2 && x.tense === "present") : null;
      if (verbNext && !parts.length) r = verbNext;
      if (b[i] === "sei") r = options.find((x) => x.lemma === (next.some((x) => x.number === "p") ? "sei" : "essere")) ?? r;
      if (subject !== undefined) r = options.find((x) => x.lemma === r.lemma && finite(x) && x.person === subject && x.tense !== "polite" && x.tense !== "subjunctive") ?? r;
    }
    // "Change channel!": an English sentence that opens with the bare verb is an instruction
    const order = (i === 0 || /[.!?:,]$/.test(tokens[i - 1].text)) && all.find((x) => ["command", "polite"].includes(x.tense) && (openTenses.has(x.tense) || firstCount.has(b[i])) && x.plain && new RegExp(`(^|[.!?:,] )${x.plain.split(" ")[0]}\\b`, "i").test(en));
    if (order && (finite(r) || i === 0)) r = order;
    else if (i === 0 && !order && finite(r) && r.person === 2 && r.tense === "present" && r.lemma !== "essere" && en && !/^(he|she|it|you|do|does|is|are|there|i|we|they|did|has|have|will)\b/i.test(en)) r = all.find((x) => x.lemma === r.lemma && x.tense === "command") ?? r;
    // after "spero che", "è importante che", "prima che"… the first verb is a congiuntivo, also where its form is shared
    if (openTenses.has("subjunctive") && !t.lemma) {
      const che = b.lastIndexOf("che", i);
      const asks = che > 0 && tokens.slice(0, che).some((x, k) => MOOD.has(x.lemma) || MOOD.has(b[k]) || (x.chunk && MOOD_PHRASE.has(x.chunk))) && !tokens.slice(che + 1, i).some((x) => finite(x) || /[.!?;:]$/.test(x.text)) && !tokens.slice(0, che).some((x) => /^(so|sai|sa|sicuro|sicura|evidente|vero|detto|dice)$/.test(bare(x.text)));
      if (asks || b[i - 1] !== undefined && b.slice(0, i).includes("patto")) {
        let k = i - 1;
        while (k >= 0 && (CLITICS[b[k]] || ["non", "me", "te", "ce", "ve", "glielo", "gliela"].includes(b[k]))) k--;
        const subject = { tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 }[b[k]];
        const mood = all.filter((x) => x.tense === "subjunctive" && (x.lemma === r.lemma || !finite(r)));
        if (mood.length) r = mood.find((x) => x.person === subject) ?? mood.find((x) => x.person === 2) ?? mood[0];
        if (mood.length && !t.gloss) {
          const follows = ["tu", "lui", "lei"].includes(b[i + 1]) || (tokens[i + 1] && isName(tokens[i + 1].text)) || ["il", "la", "i", "le", "gli", "qualcuno"].includes(b[i + 1]) && !/rsi$/.test(r.lemma) && ["arrivare", "tornare", "venire", "partire"].includes(r.lemma);
          t.gloss = b[k] === "io" ? (mood.find((x) => x.person === 1) ?? r).plain.replace(/^are\b/, "am") : b[k] === "che" && !follows ? (r.person === 2 ? r.gloss.replace(/^he\/she (?=(is|rains|snows|seems|costs|happens|works|disappears)\b)/, "it ") : r.gloss) : r.plain;
        }
      }
    }
    if (BETTER && !t.lemma && r.tense === "noun" && !ARTICULATED.has(b[i])) {
      const verb = options.find((x) => finite(x) && x.person === 0) ?? options.find((x) => finite(x));
      const opens = i === 0 || /[.!?:]$/.test(tokens[i - 1].text);
      if (verb && (opens && tokens.length > i + 1 && !/[.,!?:;]$/.test(t.text) || ["quando", "che", "se", "non", "mentre", "dove", "io", "mi", "ti", "ci", "vi", "lo", "si", "cui", "chi"].includes(before))) r = verb;
    }
    if (BETTER && !t.lemma && finite(r) && ["molto", "poco", "tanto", "troppo", "con", "per", "senza", "di", "un", "il", "in", "sola", "nuova", "quante", "quanti"].includes(before) && options.some((x) => x.tense === "noun")) r = options.find((x) => x.tense === "noun");
    t.lemma = r.lemma;
    t.tense = r.tense;
    t.person = r.person;
    t.number = r.number;
    t.agree = r.agree;
    if (!openTenses.has(r.tense) && gates[r.tense] && !firstCount.get(b[i])?.has(r.lemma)) problem(at, `"${t.text}" is ${r.tense}, which comes in unit ${gates[r.tense]}`);
    tenses.push(r.tense);
    if (t.gloss === undefined || t.gloss === "") {
      const prev = tokens[i - 1];
      const said = prev && !/[.,!?:;]$/.test(prev.text) && (((prev.name || prev.tense === "noun") && [2, 5].includes(r.person)) || ["qual", "dove", "come", "quanto", "quando", "cosa"].includes(b[i - 1]) && r.lemma === "essere" || ["io", "tu", "lui", "lei", "noi", "voi", "loro", "che", "chi", "questo", "quello", "nessuno", "tutti", "qualcuno", "ognuno"].includes(b[i - 1]));
      const during = r.during && (b.includes("mentre") || tenses.filter((x) => x === "participle").length);
      const fromA1 = top(literalOf.get(`${b[i]}|${r.lemma}`));
      const verbal = r.person !== undefined && r.person !== null && kindOf.get(r.lemma) === "verb";
      t.gloss = verbal && r.tense !== "present" ? (said ? (during ? r.during : r.plain) : r.gloss.split(" ")[0] + " " + (during ? r.during : r.plain))
        : verbal ? (said ? r.plain : fromA1 && (fromA1.split(" ").length > 1 || r.person === 2) ? fromA1 : r.gloss) : fromA1 ?? r.gloss ?? "";
      if (["command", "polite"].includes(r.tense)) t.gloss = r.plain;
      if (b[i] === "sono" && r.lemma === "essere") { const plural = tokens.slice(0, i).some((x) => x.number === "p" && !x.agree) || ["loro", "tutti", "tutte"].includes(b[i - 1]); t.gloss = plural ? "are" : next.some((x) => x.number === "p" || (x.agree ?? []).every((a) => a[1] === "p") && x.agree) ? "they are" : "I am"; }
      if (r.lemma === "bravo") t.gloss = "good";
      if (Object.hasOwn(SENSE, b[i])) t.gloss = SENSE[b[i]];
      if (packId === "it-b1") {
        if (r.tense === "noun" && again.has(r.lemma)) t.gloss = r.number === "p" ? pluralEn(again.get(r.lemma)) : again.get(r.lemma);
        if (b[i] === "tempo" && !b.some((x) => ["fa", "farà", "previsioni", "brutto", "bel"].includes(x))) t.gloss = "time";
        if (b[i] === "prima" && b[i + 1] === "che") t.gloss = "before";
        if (verbal && ["qualcuno", "nessuno", "ognuno", "chi", "tutti"].includes(b[i - 1])) t.gloss = r.plain;
      }
      if (b[i] === "perché" && i > 0 && !/\?/.test(source)) t.gloss = "because";
      if (b[i] === "prima" && ["di", "del", "della", "dei", "dell'"].includes(b[i + 1] ?? "")) t.gloss = "before";
      if (b[i] === "tutto" && ["il", "lo", "la"].includes(b[i + 1])) t.gloss = "all";
      if (b[i] === "piano" && !DETERMINERS.has(before ?? "") && !["al", "primo", "secondo", "terzo"].includes(before ?? "")) t.gloss = "slowly";
      if (r.lemma === "di" && b.slice(0, i).some((x) => ["più", "meno", "migliore", "peggio", "meglio"].includes(x)) && tokens[i - 1]?.tense === "adjective") t.gloss = b[i] === "di" ? "than" : "than the";
      if (["noi", "lui", "loro", "me", "te"].includes(b[i]) && ["da", "con", "per", "a", "di", "d'"].includes(before ?? "")) t.gloss = { noi: "us", lui: "him", loro: "them", me: "me", te: "you" }[b[i]];
      if (r.lemma === "stare" && readings.get(b[i + 1])?.some((x) => x.tense === "gerund")) t.gloss = { 0: "I am", 1: "you are", 2: "is", 3: "we are", 4: "you are", 5: "they are" }[r.person] ?? "is";
      if (["piovere", "nevicare"].includes(r.lemma) && r.tense === "imperfect") t.gloss = r.lemma === "piovere" ? "it was raining" : "it was snowing";
      if (b[i] === "che" && i > 0 && !/[.!?:]$/.test(tokens[i - 1].text)) t.gloss = "that";
      if (b[i] === "si" && !next.some((x) => x.lemma.endsWith("rsi")) && !(["è", "sono", "era"].includes(b[i + 1]) && readings.get(b[i + 2])?.some((x) => x.lemma.endsWith("rsi")))) t.gloss = "one";
      if (b[i] === "a" || b[i] === "ad") t.gloss = tokens.slice(Math.max(0, i - 3), i).some((x) => /^(andare|venire|tornare|arrivare|salire|scrivere|telefonare|chiedere|dare|dire|mandare|regalare|simile|trasferirsi|piacere|prestare|spiegare|presentare|raccontare|promettere|mostrare|restituire|consegnare|parlare|credere|riuscire|cominciare|imparare|continuare|rispondere|invitare|raggiungere|allergico|riportare)$/.test(x.lemma ?? "")) || next.some((x) => x.tense === "infinitive") ? "to" : "at";
      if (r.number === "sp" && ["le", "i", "gli", "due", "tre", "molte", "molti", "quante", "quanti", "mie", "miei"].includes(before ?? "")) t.gloss = pluralEn(shortGloss(glossOf.get(r.lemma) ?? t.gloss));
      if (r.lemma === "essere" || ["parere", "servire", "bastare", "mancare", "interessare", "dipendere", "sembrare", "funzionare", "piovere", "nevicare", "succedere", "costare"].includes(r.lemma)) t.gloss = t.gloss.replace(/^he\/she /, "it ");
      if (r.lemma === "molto" && ["molto", "molta", "molti", "molte"].includes(b[i])) { const nx = next[0]; t.gloss = /i$|e$/.test(b[i]) ? "many" : nx && next.some((x) => x.tense === "adjective") && !/[.,!?]$/.test(t.text) || ["bene", "male", "presto", "tardi", "lontano", "vicino"].includes(b[i + 1]) ? "very" : next.some((x) => x.tense === "noun") ? "much" : "a lot"; }
      if (["pochi", "poche"].includes(b[i])) t.gloss = "few";
    }
  });
  // a reflexive verb's pronoun, literally
  tokens.forEach((t, i) => { if (REFLEXIVE[b[i]] && tokens[i + 1]?.lemma?.endsWith("rsi") && !t.chunk) t.gloss = REFLEXIVE[b[i]]; });
  tokens.forEach((t) => { if (t.name) { const n = t.text.replace(/[.,!?:;]+$/, ""); if (Object.hasOwn(PLACE, n)) t.gloss ??= PLACE[n]; } else if (t.gloss) t.gloss = t.gloss.replace(/\ba (?=[aeiou])(?!u(?:niv|se|til))/g, "an "); });
  if (BETTER) closer(tokens, b, en, readings);
  const words = tokens.map((t) => (t.lemma ? [t.text, t.lemma] : [t.text]));
  tokens.forEach((t) => { if (t.gloss && !t.name && !/^(I\b|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)days?\b|Christmas|Easter|Italian|English|Irish|French|German|Spanish|Japanese|Chinese|Swiss|Russian|Egyptian|Italy|Japan|France|January|February|March|April|May|June|July|August|September|October|November|December|New Year|CV|Mr|Mrs|Dr)/.test(t.gloss)) t.gloss = t.gloss.replace(/^./u, (c) => c.toLocaleLowerCase()); });
  const literal = [];
  const moved = [];
  tokens.forEach((t, i) => {
    const end = t.text.match(/[.,!?…:;]+$/u)?.[0] ?? "";
    if (t.chunk) {
      if (t.head) literal.push([t.said ?? (packId === "it-b1" ? chunkText.get(t.chunk)?.en.split(", ")[0] : chunkText.get(t.chunk)?.en)?.replace(/[?!.]+$/, "") ?? t.text]);
      const last = !tokens[i + 1] || tokens[i + 1].head !== false || tokens[i + 1].chunk !== t.chunk;
      if (last && end && i < tokens.length - 1) literal[literal.length - 1][0] += end;
    } else literal.push([(t.gloss ?? (t.text.slice(0, t.text.length - end.length) || t.text)) + (i < tokens.length - 1 ? end : "")]);
    if (t.tense === "adjective" && tokens[i - 1]?.tense === "noun" && !/[.,!?:;]$/.test(tokens[i - 1].text)) moved.push(t.text);
  });
  return { tokens, words, literal, moved, chunks: [...new Set(chunks)], tenses, text: tokens.map((t) => t.text).join(" ") };
}

const stripEnd = (text) => { const m = /([.?!…])$/u.exec(text); return m ? [text.slice(0, -1), m[1]] : [text, ""]; };
const cap = (s) => s.replace(/^./u, (c) => c.toLocaleUpperCase());

/** One wrong version: "a>b" changes those words, anything else is the whole sentence. */
function wrongOf(spec, text, at) {
  if (!spec.includes(">")) return spec;
  const [from, to] = spec.split(">").map((s) => s.trim());
  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`(^|[\\s"(])(${esc})(?=$|[\\s.,!?…:;")])`, "iu").exec(text);
  if (!m) { problem(at, `wrong version: "${from}" isn't in "${text}"`); return text; }
  const start = m.index + m[1].length;
  const out = (text.slice(0, start) + to + text.slice(start + m[2].length)).replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
  return start === 0 || /[.!?] $/.test(text.slice(0, start)) ? out.slice(0, start) + cap(out.slice(start)) : out;
}

const hash = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const shuffled = (list, seed) => list.map((x, i) => [hash(`${seed}:${i}:${x}`), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/** The grammar a sentence shows, from its forms. */
function conceptsOf(p, sentence, extra) {
  const found = [...extra];
  const b = p.tokens.map((t) => bare(t.text));
  const own = (id) => (meta.patterns[`${packId}.${id}`] ? `${packId}.${id}` : LEVELS.map((l) => `${l}.${id}`).find((x) => Object.hasOwn(allPatterns, x)));
  const add = (id) => id && !found.includes(id) && found.push(id);
  const past = p.tokens.some((t, i) => t.tense === "participle" && i > 0);
  if (p.tenses.includes("imperfect")) add(past ? own("contrasto") : own("imperfetto"));
  if (p.tenses.includes("future")) add(own("futuro"));
  if (p.tenses.includes("conditional")) add(own("condizionale"));
  if (p.tenses.includes("subjunctive")) add(own("congiuntivo"));
  if (p.tokens.some((t) => t.lemma === "gli" && !t.chunk)) add(own("indiretti"));
  if (past) {
    const i = p.tokens.findIndex((t, k) => t.tense === "participle" && k > 0);
    const aux = p.tokens.slice(Math.max(0, i - 2), i).map((t) => t.lemma);
    if (p.tokens.slice(Math.max(0, i - 3), i).some((t) => t.tense === "imperfect" && ["avere", "essere"].includes(t.lemma)) && Object.hasOwn(meta.patterns, "it-b1.trapassato")) found.splice(0, found.length, ...found.filter((x) => x !== "it-a2.contrasto"), "it-b1.trapassato");
    if (aux.includes("avere")) add("perfect");
    else if (aux.includes("essere")) add("essere-perfect");
  }
  if (p.tokens.some((t, i) => t.tense === "gerund" && p.tokens[i - 1]?.lemma === "stare")) add("progressive");
  if (p.tokens.some((t) => t.lemma?.endsWith("rsi"))) add("reflexive");
  if (p.chunks.some((c) => /piac/.test(c)) || p.tokens.some((t) => t.lemma === "piacere")) add("piacere");
  if (p.tokens.some((t, i) => ["potere", "volere", "dovere", "sapere"].includes(t.lemma) && p.tokens.slice(i + 1, i + 4).some((x) => x.tense === "infinitive"))) add("modal");
  if (p.tokens.some((t) => t.lemma === "lo" && !t.chunk)) add("object-pronoun");
  if (p.tokens.some((t) => ["mio", "tuo", "suo", "nostro", "vostro"].includes(t.lemma))) add("possessive");
  if (b.some((x) => /^(non|nessuno|niente)$/.test(x))) add("negation");
  if (b.some((x) => /^(al|allo|alla|ai|agli|alle|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dallo|dalla|dai|dagli|dalle|all'.*|dell'.*|nell'.*|sull'.*|dall'.*)$/.test(x))) add("articulated");
  if (p.chunks.some((c) => /^(c-e|ci-sono)$/.test(c))) add("c-e");
  if (/\?/.test(sentence)) add("question");
  if (p.tenses.includes("adjective")) add("gender");
  if (p.tenses.includes("present")) add("present");
  if (!found.length) add("gender");
  return found.slice(0, 4);
}
const allPatterns = Object.assign({}, ...earlierPacks.map((p) => p.patterns), meta.patterns);

// One letter too few in a double consonant, a mistake of every beginner (difeto for difetto), where that makes no other word. The list was
// made against the spoken frequency list and is kept beside the tool: FREQ=<it_50k.txt> MISSPELL=1 makes it again.
const misspeltPath = join(here, "misspelt.json");
const misspelt = existsSync(misspeltPath) ? read(misspeltPath) : {};

const pack = { format: "lexicommons-pack", version: 2, id: packId, name: meta.name, about: meta.about, language: "it", from: "en", topics: {}, words: {}, chunks: {}, patterns: {}, items: [], lessons: [], units: [], stories: [], tasks: [] };
const extras = { about: "What the exercise ladder needs and the pack format has no field for; built by tools/build.mjs, never written by hand.", pack: packId, items: {} };
const units = [];
const A1_TOPICS = earlierPacks[0].topics;
const learned = new Map(); // item key → { gloss, kind, unit } for wrong choices by meaning
for (const p of earlierPacks) for (const l of p.lessons) for (const w of l.words) if (!learned.has(w.lemma)) learned.set(w.lemma, { gloss: shortGloss(p.words[w.lemma] ?? w.means), kind: kindOf.get(w.lemma), theme: l.theme });
const learnedPhrases = new Map(earlierPacks.flatMap((p) => Object.entries(p.chunks)).map(([id, c]) => [id, c]));
const HEAVY = new Set(meta.notAChoice ?? []);
const usedPatterns = new Set();

const files = readdirSync(join(draft, "source", packId)).filter((f) => f.endsWith(".txt")).sort();
const dup = new Set();
for (const file of files) {
  const lines = readFileSync(join(draft, "source", packId, file), "utf8").split("\n");
  let unit = null, lesson = null, story = null, task = null, number = 0;
  const path = [];
  for (const [n, raw] of lines.entries()) {
    const line = raw.trim();
    const at = `${file}:${n + 1}`;
    if (!line || line.startsWith("//")) continue;
    let m;
    if ((m = /^unit: (.+)$/.exec(line))) {
      const [id, title, place, needs, prefix, canDo] = m[1].split("|").map((s) => s.trim());
      unit = { id, title, canDo, place, needs: needs.split(",").map((s) => s.trim()), path };
      unit.prefix = prefix;
      for (const [tense, from] of Object.entries(gates)) if (from === id) openTenses.add(tense);
      pack.units.push({ id, title });
      units.push(unit);
    } else if ((m = /^lesson: (.+)$/.exec(line))) {
      const [id, title, theme, topic] = m[1].split("|").map((s) => s.trim());
      lesson = { id, title, unit: unit.id, theme, words: [], phrases: [], concept: null, items: [] };
      lesson.topic = topic ?? theme;
      pack.lessons.push(lesson);
      path.push({ lesson: `${packId}/${id}` });
      story = task = null;
    } else if ((m = /^concept: (\S+) \| (.+)$/.exec(line))) {
      lesson.concept = { pattern: m[1].includes(".") || !meta.patterns[`${packId}.${m[1]}`] ? m[1] : `${packId}.${m[1]}`, line: m[2] };
      if (!lesson.concept.pattern.includes(".") && packId === "it-b1") lesson.concept.pattern = LEVELS.map((l) => `${l}.${m[1]}`).find((x) => Object.hasOwn(allPatterns, x)) ?? m[1];
      usedPatterns.add(lesson.concept.pattern);
    } else if ((m = /^\+ (.+?)(?: \[([^\]]+)\])?(?: \(([^)]+)\))? = ([^;^]+)(?:; ([^^]+))?(?:\^ (.+))?$/.exec(line))) {
      const [, lemma, formText, article, gloss, about, picture] = m.map((x) => x?.trim());
      const isNew = !knownLemmas.has(lemma);
      const g = gloss;
      if (packId === "it-b1" && !isNew && article) again.set(lemma, shortGloss(gloss));
      let forms = formText ? formText.split("/") : [lemma];
      if (formText === "*") forms = isVerb(lemma, g) ? verbForms(lemma, g).filter((f) => f.tense === "present").slice(0, 3).map((f) => f.form) : [lemma, lemma.slice(0, -1) + "a"];
      if (/^adj$/.test(article ?? "")) kindOf.set(lemma, "adjective");
      teach(lemma, g, { article: article === "adj" ? undefined : article, forms });
      const art = article === "adj" ? undefined : article?.replace(/[mf]$/, "");
      for (const f of forms) if (!(readings.get(f.toLocaleLowerCase()) ?? []).some((r) => r.lemma === lemma && r.tense !== "other") && isVerb(lemma, g)) note(at, `form "${f}" of ${lemma} isn't one the tool makes: check it`);
      if (isNew || !Object.hasOwn(pack.words, lemma)) pack.words[lemma] = isNew ? g : glossOf.get(lemma);
      lesson.words.push({ lemma, forms, ...(art ? { article: art } : {}), means: about ? `${g}: ${about}` : g });
      lesson.fresh ??= [];
      lesson.fresh.push({ key: `w:${lemma}`, lemma, forms: forms.map((f) => f.toLocaleLowerCase()), gloss: shortGloss(g), kind: kindOf.get(lemma), picture, at, isNew });
      if (isNew) learned.set(lemma, { gloss: shortGloss(g), kind: kindOf.get(lemma), theme: lesson.theme, lesson: lesson.id });
    } else if ((m = /^\+p ([\p{Ll}\p{N}-]+) \| ([^|]+) \| ([^|]+) \| ([^^]+)(?:\^ (.+))?$/u.exec(line))) {
      const [, id, text, en, about, picture] = m.map((x) => x?.trim());
      if (chunkText.has(id)) problem(at, `the phrase ${id} is taught already`);
      pack.chunks[id] = { text, en, about };
      teachChunk(id, pack.chunks[id]);
      lesson.phrases.push(id);
      lesson.fresh ??= [];
      lesson.fresh.push({ key: `c:${id}`, phrase: id, gloss: en, kind: "phrase", picture, at });
      learnedPhrases.set(id, { text, en, lesson: lesson.id });
    } else if ((m = /^story: (.+)$/.exec(line))) {
      const [id, title] = m[1].split("|").map((s) => s.trim());
      story = { id, title, lines: [], glossed: {}, questions: [] };
      task = null;
      pack.stories.push(story);
      path.push({ story: `${packId}/${id}` });
    } else if ((m = /^gloss: (.+?) = (.+)$/.exec(line))) {
      const [lemma, form] = m[1].split("/");
      story.glossed[lemma] = m[2];
      addReading({ form: form ?? lemma, lemma, tense: "other", gloss: m[2].split(/[,;(]/)[0].trim(), plain: m[2] });
    } else if (story && (m = /^\? ([^|]+)\|(.+)$/.exec(line))) {
      const options = m[2].split("|").map((s) => s.trim());
      const answer = options.findIndex((o) => o.startsWith("*"));
      if (answer < 0) problem(at, "no right answer marked");
      story.questions.push({ q: m[1].trim(), options: options.map((o) => o.replace(/^\*/, "")), answer });
    } else if ((m = /^task: (.+)$/.exec(line))) {
      const [id, prompt] = m[1].split("|").map((s) => s.trim());
      task = { id, kind: "speaking", prompt, parts: [], model: null };
      story = null;
      pack.tasks.push(task);
      path.push({ speaking: `${packId}/${id}` });
    } else if (task && (m = /^- ([^:]+): (.+)$/.exec(line))) task.parts.push({ says: m[1].trim(), accept: m[2].split("|").map((s) => s.trim()) });
    else if (task && (m = /^model: (.+)$/.exec(line))) {
      const p = parse(m[1], at);
      task.model = { text: p.text, words: p.words, ...(p.chunks.length ? { chunks: p.chunks } : {}) };
    } else if (story && (m = /^(\p{Lu}[\p{L} ]*): (.+?) = (.+)$/u.exec(line))) {
      const p = parse(m[2], at);
      story.lines.push({ who: m[1], text: p.text, means: m[3].trim(), words: p.words, ...(p.chunks.length ? { chunks: p.chunks } : {}) });
      p.tokens.forEach((t) => t.lemma && seenForms.set(bare(t.text), t.lemma));
    } else if (lesson && !story && !task && (m = /^(.+?) = (.+?)(?: ~ (.+?))?(?: ; ([^;#]+?))?(?: #(.+))?$/.exec(line))) {
      const [, it, en, wrongs, gap, tags] = m;
      const other = /^(.*?)(?: @([fm])([sl]) (.+))$/.exec(en);
      const p = parse(it, at, other ? other[1] : en);
      const id = `${unit.prefix}-${++number}`;
      const [body, punct] = stripEnd(p.text);
      const words = p.words.map((w) => [...w]);
      words[words.length - 1][0] = stripEnd(words.at(-1)[0])[0];
      const key = p.text.toLocaleLowerCase();
      if (dup.has(key) || earlierSentences.has(key)) problem(at, `the sentence is there already: ${p.text}`);
      dup.add(key);
      const extra = (tags ?? "").split(/[ #]+/).filter(Boolean).map((t) => (meta.patterns[`${packId}.${t}`] ? `${packId}.${t}` : Object.keys(allPatterns).find((x) => x.endsWith(`.${t}`)) ?? t));
      const concepts = conceptsOf(p, p.text, extra);
      concepts.forEach((c) => usedPatterns.add(c));
      const item = { id, topic: lesson.topic, concepts, ...(p.chunks.length ? { chunks: p.chunks.slice(0, 4) } : {}), text: p.text, means: (other ? other[1] : en).trim(), words, punct, literal: p.literal, english: null, moved: [...new Set(p.moved.map((x) => stripEnd(x)[0]))].filter((x) => words.some((w) => w[0] === x)), wrong: (wrongs ?? "").split("|").map((w) => w.trim()).filter(Boolean).map((w) => wrongOf(w, p.text, at)) };
      const auto = maker({ readings, seen: seenForms, genderOf, kindOf, heavy: HEAVY, hash, misspelt, about: packId === "it-a1" ? null : learned });
      for (const w of auto.wrongs(p.tokens, p.text, id)) if (item.wrong.length < 2 && !item.wrong.includes(w)) item.wrong.push(w);
      if (!item.wrong.length) problem(at, "no wrong version: write one");
      else if (item.wrong.length < 2) note(at, "only one wrong version");
      if (other) item.otherGender = { text: other[4].includes(">") ? wrongOf(other[4].trim(), p.text, at) : other[4].trim(), gender: other[2], who: other[3] === "s" ? "speaker" : "listener" };
      // "Sono arrivata" said by a man is "Sono arrivato": the other gender's sentence, where only the speaker or the listener decides it
      if (!item.otherGender) {
        const changed = p.tokens.map((t, i) => {
          const form = bare(t.text);
          if (!/[oa]$/.test(form) || !["participle", "adjective", "superlative"].includes(t.tense) || ["noun"].includes(p.tokens[i + 1]?.tense) || ["tutto", "molto", "primo", "secondo"].includes(t.lemma)) return null;
          for (let k = i - 1; k >= Math.max(0, i - 4); k--) {
            const back = p.tokens[k];
            if (back.tense === "noun" || back.name || /[.!?:,;]$/.test(back.text) || ["un", "una", "uno", "il", "la"].includes(bare(back.text))) return null;
            if (/^(sono|ero|sarò)$/.test(bare(back.text)) && back.lemma === "essere") return "speaker";
            if (/^(sei|eri|sarai)$/.test(bare(back.text)) && back.lemma === "essere") return "listener";
          }
          return null;
        });
        const at0 = changed.findIndex(Boolean);
        if (at0 >= 0 && !p.chunks.includes("da-piccolo")) {
          const female = /a$/.test(bare(p.tokens[at0].text));
          const other = p.tokens.map((t, i) => (changed[i] ? t.text.replace(female ? /a(?=[.,!?…:;]*$)/u : /o(?=[.,!?…:;]*$)/u, female ? "o" : "a") : t.text)).join(" ");
          const name = p.tokens.find((t) => t.name);
          if (changed[at0] === "speaker" || !name) { item.otherGender = { text: other, gender: female ? "m" : "f", who: changed[at0] }; item.wrong = item.wrong.filter((w) => w.toLocaleLowerCase() !== other.toLocaleLowerCase()); if (!item.wrong.length) problem(at, "its only wrong version is the other gender's sentence"); }
        }
      }
      if (gap) {
        const opts = gap.split("/").map((s) => s.trim());
        const nth = /^(.+)#(\d)$/.exec(opts[0]);
        const right = nth ? nth[1] : opts[0];
        const places = words.flatMap((w, i) => (bare(w[0]) === right.toLocaleLowerCase() ? [i] : []));
        const index = places[nth ? Number(nth[2]) - 1 : 0];
        if (index === undefined) problem(at, `gap: "${right}" isn't a word of the sentence`);
        else {
          const word = words[index][0];
          const end = word.match(/[^\p{L}\p{M}\p{N}']+$/u)?.[0] ?? "";
          const capital = /^\p{Lu}/u.test(word) && index === 0;
          let options = opts.map((o, i) => (i === 0 ? word : (capital ? cap(o) : o) + end));
          if (!words[index][1]) problem(at, `gap: "${right}" is part of a phrase or a name`);
          else if (opts.length === 1) {
            const found = auto.choices(p.tokens, index, id, item.means);
            if (found) opts.push(...found);
            else problem(at, `gap: no rule makes wrong choices for "${right}": write three`);
            options = opts.map((o, i) => (i === 0 ? word : (capital ? cap(o) : o) + end));
          }
          if (options.length !== 4) note(at, `gap has ${options.length} choices: "${right}"`);
          item.gap = { index, options: shuffled(options, id) };
          item.gapCheck = opts.slice(1);
          if (packId !== "it-a1" && gap.includes("/")) item.gapAuto = auto.choices(p.tokens, index, id, item.means);
        }
      } else problem(at, "no gap");
      const fit = words.length;
      if (fit > (meta.longest ?? 12)) note(at, `${fit} words: long for the level`);
      item.at = at;
      pack.items.push(item);
      lesson.items.push(id);
      p.tokens.forEach((t) => t.lemma && seenForms.set(bare(t.text), t.lemma));
    } else problem(at, `can't read this line: ${line.slice(0, 80)}`);
  }
  path.push({ speed: true }, { test: true });
  // wrong gap choices are forms the learner has met: earlier, or in this unit
  for (const item of pack.items.filter((i) => i.gapCheck)) {
    // a choice written by hand that no sentence says yet is replaced by one the rules make
    if (item.gapAuto) {
      const right = item.words[item.gap.index][0], end = right.match(/[^\p{L}\p{M}\p{N}']+$/u)?.[0] ?? "", up = /^\p{Lu}/u.test(right) && item.gap.index === 0;
      const keep = item.gapCheck.filter((o) => seenForms.has(o.toLocaleLowerCase()));
      for (const o of item.gapAuto) if (keep.length < 3 && !keep.some((k) => k.toLocaleLowerCase() === o)) keep.push(o);
      if (keep.length === 3) { item.gapCheck = keep; item.gap.options = shuffled([right, ...keep.map((o) => (up ? cap(o) : o) + end)], item.id); }
    }
    delete item.gapAuto;
    const unseen = item.gapCheck.filter((o) => !seenForms.has(o.toLocaleLowerCase()));
    if (item.gapCheck.length - unseen.length < 2) note(item.at, `gap: the app would drop ${unseen.join(", ")} (no sentence so far writes them)`);
    for (const o of unseen) if (!readings.has(o.toLocaleLowerCase())) problem(item.at, `gap choice "${o}" isn't a form of any word taught`);
    delete item.gapCheck;
  }
}

// A1 is in the app already: its source here holds only what is added, and a1.mjs puts it into a draft copy of the pack
if (packId === "it-a1") {
  const { improve } = await import("./a1.mjs");
  improve({ live: earlierPacks[0], added: pack.items, stories: pack.stories, parse, maker, readings, genderOf, kindOf, HEAVY, hash, misspelt, shuffled, cap, bare, problems, notes, draft, extrasOf: { learned, learnedPhrases, shortGloss, glossOf } });
  process.exit(problems.length ? 1 : 0);
}

// ---- Extras: what the ladder needs, item by item ---------------------------------------------------------------------------------------
const byItem = new Map(pack.items.map((i) => [i.id, i]));
for (const lesson of pack.lessons) for (const f of lesson.fresh ?? []) {
  if (!f.isNew) continue;
  const entry = lesson.words.find((w) => w.lemma === f.lemma);
  for (const id of lesson.items) for (const [t, l] of byItem.get(id).words) if (l === f.lemma && !f.forms.includes(bare(t))) { f.forms.push(bare(t)); entry.forms.push(/^\p{Lu}/u.test(entry.forms[0]) ? cap(bare(t)) : bare(t)); }
}
const similar = (a, b) => { const A = new Set(a.toLocaleLowerCase().split(/\W+/).filter((w) => w.length > 2)); return b.toLocaleLowerCase().split(/\W+/).some((w) => w.length > 2 && A.has(w)); };
const everyLemma = new Set();
for (const lesson of pack.lessons) {
  const later = pack.lessons.slice(pack.lessons.indexOf(lesson));
  for (const f of lesson.fresh ?? []) {
    const uses = later.flatMap((l) => l.items).map((id) => byItem.get(id)).filter((i) => (f.phrase ? i.chunks?.includes(f.phrase) : i.words.some(([t, l]) => l === f.lemma && (f.forms.includes(bare(t)) || kindOf.get(f.lemma) !== "verb" || f.forms.length === 1))));
    const inLesson = uses.filter((i) => lesson.items.includes(i.id));
    const gaps = uses.filter((i) => i.gap && i.words[i.gap.index][1] === f.lemma);
    const whole = uses.filter((i) => i.words.length >= 3 && i.words.length <= 9);
    // three wrong meanings: the same kind of word, met by then, nothing that shares an English word, none on the not-a-choice list
    const pool = f.phrase
      ? [...learnedPhrases.entries()].filter(([id, c]) => id !== f.phrase && !similar(c.en, f.gloss)).map(([id, c]) => ({ it: c.text, en: c.en, near: c.lesson === lesson.id ? 2 : 0 }))
      : [...learned.entries()].filter(([l, w]) => l !== f.lemma && w.kind === f.kind && !HEAVY.has(l) && w.gloss && !similar(w.gloss, f.gloss) && (!w.lesson || pack.lessons.findIndex((x) => x.id === w.lesson) <= pack.lessons.indexOf(lesson))).map(([l, w]) => ({ it: l, en: w.gloss, near: (w.lesson === lesson.id ? 2 : 0) + (w.theme === lesson.theme ? 1 : 0) }));
    const picked = [];
    for (const c of pool.sort((a, b) => b.near - a.near || hash(f.key + a.it) - hash(f.key + b.it))) if (picked.length < 3 && !picked.some((x) => similar(x.en, c.en) || x.en === c.en)) picked.push(c);
    const entry = { lesson: lesson.id, ...(f.phrase ? { phraseGap: uses.slice(0, 2).map((i) => i.id) } : { gap: gaps.map((i) => i.id) }), whole: whole.map((i) => i.id), choices: picked.map(({ it, en }) => [it, en]), ...(f.picture ? { picture: f.picture } : {}) };
    extras.items[`${lesson.id}/${f.key}`] = entry;
    if (uses.length < 2 && process.env.FULL) note(f.at, `${f.key}: only ${uses.length} sentence(s)`);
    if (!f.phrase && !gaps.length) note(f.at, `${f.key}: no gap sentence of its own`);
    if (!whole.length) note(f.at, `${f.key}: no sentence of 3 to 9 words`);
    if (!inLesson.length) problem(f.at, `${f.key}: not used in its lesson`);
    if (picked.length < 3) note(f.at, `${f.key}: only ${picked.length} choices by meaning`);
    if (f.lemma && everyLemma.has(f.lemma + f.forms) ) problem(f.at, `${f.lemma} is taught twice with the same forms`);
    everyLemma.add(f.lemma + f.forms);
  }
}
// a wrong version that the course itself says somewhere is right Italian
const right = new Map([...earlierPacks.flatMap((p) => p.items), ...pack.items].map((i) => [i.text.toLocaleLowerCase(), i.id]));
for (const i of pack.items) { for (const w of i.wrong) if (right.has(w.toLocaleLowerCase())) problem(i.at, `wrong version is a right sentence: ${w}`); delete i.at; }
for (const l of pack.lessons) { pack.lessons[pack.lessons.indexOf(l)] = { id: l.id, title: l.title, unit: l.unit, theme: l.theme, words: l.words, phrases: l.phrases, concept: l.concept, items: l.items }; }
// Phrases of earlier packs that sentences here use travel with the pack: a pack may only name its own phrases or a built-in pack's.
const usedChunks = new Set([...pack.items, ...pack.stories.flatMap((s) => s.lines), ...pack.tasks.map((t) => t.model ?? {})].flatMap((x) => x.chunks ?? []));
for (const id of usedChunks) if (!Object.hasOwn(pack.chunks, id)) pack.chunks[id] = Object.assign({}, ...earlierPacks.map((p) => p.chunks))[id];
// Words of earlier packs used here, with their gloss, so the pack stands on its own.
for (const w of [...pack.items, ...pack.stories.flatMap((s) => s.lines), ...pack.tasks.map((t) => t.model ?? { words: [] })].flatMap((x) => x.words)) if (w[1] && !Object.hasOwn(pack.words, w[1]) && glossOf.has(w[1])) pack.words[w[1]] = glossOf.get(w[1]);
for (const id of usedPatterns) if (packId === "it-b1") for (const x of allPatterns[id]?.after ?? []) if (allPatterns[x]) usedPatterns.add(x);
for (const [id, pattern] of Object.entries(allPatterns)) if (usedPatterns.has(id)) pack.patterns[id] = pattern;
for (const i of pack.items) pack.topics[i.topic] = A1_TOPICS[i.topic] ?? meta.topics?.[i.topic] ?? problem("topics", i.topic);

writeFileSync(join(draft, "packs", `${packId}.json`), `${JSON.stringify(pack)}\n`);
writeFileSync(join(draft, "extras", `${packId}.json`), `${JSON.stringify(extras, null, 1)}\n`);
const coursePath = join(draft, "courses/it.json");
const live = read(join(root, "library/courses/it.json"));
const now = existsSync(coursePath) ? read(coursePath) : live;
const mine = new Set(units.map((u) => u.id));
const rank = (u) => { const ref = u.path.find((s) => s.lesson)?.lesson.split("/")[0]; return LEVELS.indexOf(ref); };
const course = { ...live, units: [...live.units, ...[...now.units.filter((u) => !mine.has(u.id) && rank(u) > 0 && rank(u) !== LEVELS.indexOf(packId)), ...units.map(({ prefix, ...u }) => u)].sort((a, b) => rank(a) - rank(b))] };
writeFileSync(coursePath, `${JSON.stringify(course, null, 1)}\n`);

// ---- Words rarer than the level wants, when the spoken frequency list is at hand (FREQ=/path/it_50k.txt) ------------------------------------
if (process.env.FREQ && existsSync(process.env.FREQ)) {
  const rankOf = new Map(readFileSync(process.env.FREQ, "utf8").split("\n").map((l, i) => [l.split(" ")[0], i + 1]));
  const rare = [];
  for (const l of pack.lessons) for (const w of l.words) { const best = Math.min(...(readings.size ? [...readings.entries()].filter(([, rs]) => rs.some((r) => r.lemma === w.lemma)).map(([f]) => rankOf.get(f) ?? 99999) : [99999])); if (best > 10000) rare.push(`${w.lemma} (${best === 99999 ? "not in the list" : best})`); }
  console.log(`Rarer than 10,000: ${rare.join(", ") || "none"}`);
  const odd = new Set();
  for (const i of pack.items) for (const [t, l] of i.words) if (l && !rankOf.has(bare(t)) && !bare(t).includes("'")) odd.add(bare(t));
  console.log(`Written forms not in the list (check the spelling): ${[...odd].join(", ") || "none"}`);
}
if (process.env.MISSPELL && process.env.FREQ) {
  const real = new Set([...readFileSync(process.env.FREQ, "utf8").split("\n").map((l) => l.split(" ")[0]), ...readings.keys()]);
  const made = { ...misspelt };
  for (const i of pack.items) for (const [t, l] of i.words) { const w = bare(t); const m = /([bcdfglmnprstvz])\1/.exec(w); if (!l || !m || w.includes("'")) continue; const short = w.slice(0, m.index) + w.slice(m.index + 1); if (!real.has(short)) made[w] = short; }
  writeFileSync(misspeltPath, `${JSON.stringify(Object.fromEntries(Object.entries(made).sort()), null, 1)}\n`);
}
for (const [start, m] of MENDED) if (!m.used) problem("literal.md", `no sentence starts with: ${start}`);
const fresh = pack.lessons.reduce((n, l) => n + l.words.length + l.phrases.length + (l.concept ? 1 : 0), 0);
console.log(`${packId}: ${pack.units.length} units, ${pack.lessons.length} lessons, ${fresh} new items, ${pack.items.length} sentences, ${pack.stories.length} stories, ${pack.tasks.length} tasks`);
if (notes.length) console.log(`\nTo look at (${notes.length}):\n  ${notes.join("\n  ")}`);
if (problems.length) { console.log(`\nProblems (${problems.length}):\n  ${problems.join("\n  ")}`); process.exit(1); }

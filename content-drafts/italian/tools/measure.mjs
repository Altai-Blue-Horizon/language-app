// Measures a pack against the exercise ladder and the meetings of a new word (strategy, 14 Dec 2026), unit by unit:
// node content-drafts/italian/tools/measure.mjs packs/it-a1.json [--words] [--with=<earlier pack>]...
// Paths from the repository's root; --words lists the words; --with names a pack learned before, whose written forms count as met.
import { readFileSync } from "node:fs";
const pack = JSON.parse(readFileSync(process.argv[2], "utf8"));
const list = process.argv.includes("--words");
const bare = (t) => t.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}']+$/gu, "").toLocaleLowerCase();
const before = process.argv.filter((a) => a.startsWith("--with=")).map((a) => JSON.parse(readFileSync(a.slice(7), "utf8")));
const written = new Set([pack, ...before].flatMap((p) => p.items).flatMap((i) => i.words.filter((w) => w[1]).map((w) => bare(w[0]))));
const units = new Map();
const total = { items: 0, noGap: 0, weak: 0, once: 0, noWhole: 0, draw: 0 };
for (const lesson of pack.lessons) {
  const u = units.get(lesson.unit) ?? { ...Object.fromEntries(Object.keys(total).map((k) => [k, 0])), words: { noGap: [], once: [], noWhole: [] } };
  units.set(lesson.unit, u);
  for (const w of [...lesson.words, ...lesson.phrases.map((id) => ({ phrase: id }))]) {
    const forms = new Set((w.forms ?? []).map(bare));
    const uses = pack.items.filter((i) => (w.phrase ? i.chunks?.includes(w.phrase) : i.words.some(([t, l]) => l === w.lemma && forms.has(bare(t)))));
    const gaps = uses.filter((i) => i.gap && i.words[i.gap.index][1] === w.lemma && forms.has(bare(i.words[i.gap.index][0])));
    const four = gaps.some((i) => i.gap.options.filter((o) => written.has(bare(o))).length >= 4);
    const name = w.lemma ?? w.phrase;
    const hit = (key, when) => { if (when) { u[key]++; total[key]++; u.words[key]?.push(name); } };
    u.items++; total.items++;
    hit("noGap", !w.phrase && !gaps.length);
    hit("weak", !w.phrase && gaps.length && !four);
    hit("once", uses.length < 2);
    hit("noWhole", !uses.some((i) => i.words.length >= 3 && i.words.length <= 9));
  }
}
console.log("| Unit | New words and phrases | Words with no gap of their own | Gap, but never 4 choices | Only one sentence | No sentence of 3 to 9 words |\n| --- | --- | --- | --- | --- | --- |");
for (const [id, u] of units) console.log(`| ${id} | ${u.items} | ${u.noGap} | ${u.weak} | ${u.once} | ${u.noWhole} |`);
console.log(`| **all** | **${total.items}** | **${total.noGap}** | **${total.weak}** | **${total.once}** | **${total.noWhole}** |`);
if (list) for (const [id, u] of units) for (const [key, names] of Object.entries(u.words)) if (names.length) console.log(`${id} ${key}: ${names.join(", ")}`);

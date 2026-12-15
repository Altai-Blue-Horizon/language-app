// The draft of a better A1: the live pack (packs/it-a1.json, never touched) with more sentences, a gap for every word and four choices.
// Run through build.mjs: node content-drafts/italian/tools/build.mjs it-a1
// source/it-a1/new-sentences.txt  sentences to add; each goes into the lesson where its last word is taught
// source/it-a1/changes.md         gaps written by hand, texts put right, accept lists, concepts, stories
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function improve(ctx) {
  const { live, added, stories, parse, maker, readings, genderOf, kindOf, HEAVY, hash, misspelt, shuffled, cap, bare, problems, notes, draft } = ctx;
  const pack = structuredClone(live);
  // an added sentence gets its gap here, so what the builder says about gaps doesn't count
  for (const list of [problems, notes]) { const rest = list.filter((x) => !/gap/.test(x) && !/only one wrong/.test(x)); list.length = 0; list.push(...rest); }
  const read = (f) => (existsSync(join(draft, "source/it-a1", f)) ? readFileSync(join(draft, "source/it-a1", f), "utf8").split("\n") : []);
  // changes.md: "kind: what | value"
  const changes = { gap: new Map(), fix: new Map(), accept: [], concept: new Map(), note: new Map(), group: [] };
  for (const line of read("changes.md")) {
    const m = /^(gap|fix|accept|concept|note): ([^|]+) \| (.+)$/.exec(line.trim());
    const g = /^group(?: for ([^:]+))?: (.+)$/.exec(line.trim());
    if (g) changes.group.push({ for: g[1] ? new Set(g[1].split(" ")) : null, words: g[2].split(" ") });
    if (!m) continue;
    if (m[1] === "accept") changes.accept.push([m[2].trim(), m[3].trim()]);
    else changes[m[1]].set(m[2].trim(), m[3].trim());
  }
  // ---- sentences added: into the lesson where the last of their words is taught ----
  const lessonAt = new Map(pack.lessons.map((l, i) => [l.id, i]));
  const taughtAt = new Map();
  pack.lessons.forEach((l, i) => { for (const w of l.words) for (const f of w.forms) { const k = `${w.lemma}|${bare(f)}`; if (!taughtAt.has(k)) taughtAt.set(k, i); } for (const w of l.words) if (!taughtAt.has(w.lemma)) taughtAt.set(w.lemma, i); for (const c of l.phrases) taughtAt.set(`c:${c}`, i); });
  const writtenAt = new Map(); // a form some live sentence already uses
  pack.lessons.forEach((l, i) => { for (const id of l.items) for (const [t, lemma] of pack.items.find((x) => x.id === id).words) if (lemma && !writtenAt.has(`${lemma}|${bare(t)}`)) writtenAt.set(`${lemma}|${bare(t)}`, i); });
  for (const item of added) {
    let at = 0;
    for (const [t, lemma] of item.words) if (lemma) { const k = `${lemma}|${bare(t)}`; let a = Math.min(taughtAt.get(k) ?? 999, writtenAt.get(k) ?? 999);
      // a regular form of a word taught (l'insalata, i libri, giocano) is fine from the lesson that shows how such forms are made
      const plain = bare(t).replace(/^(l'|un'|d'|all'|dell'|nell'|sull'|dall')/, "");
      const r = (readings.get(bare(t)) ?? readings.get(plain) ?? []).find((x) => x.lemma === lemma);
      const from = { noun: plain !== bare(t) ? "che-lavoro-fai" : "due-pizze", adjective: "due-pizze", present: "siamo-colleghi", infinitive: "vuoi-venire", participle: "ieri", command: "ascoltate" }[r?.tense] ?? (/^(ai|agli|negli|nei|nelle|dai|dalle|sui|sulle|dello|degli)$/.test(bare(t)) ? "vicino-alla-piazza" : null);
      if (a === 999 && from && taughtAt.has(lemma)) a = Math.max(taughtAt.get(lemma), lessonAt.get(from));
      if (a === 999) problems.push(`new-sentences: "${t}" (${lemma}) in "${item.text}": this form isn't in A1`); else at = Math.max(at, a); }
    for (const c of item.chunks ?? []) at = Math.max(at, taughtAt.get(`c:${c}`) ?? 0);
    const lesson = pack.lessons[at];
    item.topic = lesson.theme;
    item.concepts = item.concepts.filter((c) => !c.includes("."));
    delete item.at; delete item.gapCheck; delete item.gapAuto;
    pack.items.push(item);
    lesson.items.push(item.id);
  }
  for (const story of stories) { const k = pack.stories.findIndex((s) => s.id === story.id); if (k < 0) problems.push(`no story ${story.id}`); else pack.stories[k] = { ...pack.stories[k], ...story }; }
  // ---- texts put right ----
  for (const [id, text] of changes.fix) {
    const item = pack.items.find((i) => i.id === id);
    if (!item) { problems.push(`changes: no sentence ${id}`); continue; }
    for (const part of text.split(" ; ")) {
      const [key, ...rest] = part.split("="); const value = rest.join("=").trim();
      if (key.trim() === "wrong") item.wrong = value.split("~").map((x) => x.trim());
      else if (key.trim() === "means") item.means = value;
      else problems.push(`changes: fix ${key}`);
    }
  }
  // ---- what stands where ----
  const at = new Map(); pack.lessons.forEach((l, i) => l.items.forEach((id) => at.set(id, i)));
  const unitAt = pack.lessons.map((l) => pack.units.findIndex((u) => u.id === l.unit));
  const seenIn = pack.units.map(() => new Map());
  for (const item of pack.items) { const u = unitAt[at.get(item.id)]; for (const [t, lemma] of item.words) if (lemma) for (let k = u; k < seenIn.length; k++) if (!seenIn[k].has(bare(t))) seenIn[k].set(bare(t), lemma); }
  const quiet = problems.length;
  const tokensOf = new Map();
  for (const item of pack.items) {
    const p = parse(item.text, item.id, item.means);
    // its words as the pack says them; the tool's reading only where both agree
    const tokens = item.words.map(([t, lemma], i) => { const x = p.tokens[i] ?? {}; const same = x.lemma === lemma; const r = lemma && !same ? (readings.get(bare(t)) ?? []).find((y) => y.lemma === lemma) : null; return same ? { ...x, text: t } : { text: t, lemma: lemma ?? null, tense: r?.tense, person: r?.person, number: r?.number, agree: r?.agree, chunk: lemma ? undefined : "x" }; });
    tokensOf.set(item.id, tokens);
  }
  problems.length = quiet; // parse's own questions about live sentences don't count here
  const auto = pack.units.map((_, u) => maker({ readings, seen: seenIn[u], genderOf, kindOf, heavy: HEAVY, hash, misspelt }));
  const clean = (o) => o.replace(/[^\p{L}\p{M}\p{N}']+$/u, "");
  const choicesFor = (item, index) => {
    const u = unitAt[at.get(item.id)];
    const right = bare(item.words[index][0]);
    const hand = changes.gap.get(`${item.id} ${right}`);
    if (hand) return hand.split("/").map((x) => x.trim());
    const old = item.gap?.index === index ? item.gap.options.map(clean).filter((o) => bare(o) !== right) : [];
    const met = old.filter((o) => seenIn[u].has(bare(o)));
    const out = [...met];
    for (const o of auto[u].choices(tokensOf.get(item.id), index, item.id) ?? []) if (out.length < 3 && !out.some((x) => bare(x) === bare(o))) out.push(o);
    // words of the same kind, told apart by the English above the gap ("eleven euros": undici, not dodici)
    if (out.length < 3) for (const g of changes.group) {
      if (!(g.for ? g.for.has(right) : g.words.some((w) => bare(w) === right))) continue;
      const inside = new Set(item.words.map(([t]) => bare(t)));
      const others = g.words.filter((w) => bare(w) !== right && seenIn[u].has(bare(w)) && !HEAVY.has(seenIn[u].get(bare(w))) && !inside.has(bare(w)) && !out.some((x) => bare(x) === bare(w)));
      for (const o of others.sort((a, b) => hash(item.id + a) - hash(item.id + b))) if (out.length < 3) out.push(o);
      if (out.length === 3) break;
    }
    if (out.length < 3) for (const o of old) if (out.length < 3 && !out.includes(o)) out.push(o);
    return out.slice(0, 3);
  };
  const four = (item, index) => choicesFor(item, index).filter((o) => seenIn[unitAt[at.get(item.id)]].has(bare(o))).length >= 3;
  // ---- a gap for every word: each word gets a sentence of its own to be the gap of ----
  const entries = pack.lessons.flatMap((l, i) => l.words.map((w) => ({ key: `${l.id} ${w.lemma}`, lemma: w.lemma, forms: new Set(w.forms.map(bare)), i })));
  const places = (e) => pack.items.flatMap((item) => (at.get(item.id) < e.i ? [] : item.words.flatMap(([t, lemma], index) => (lemma === e.lemma && e.forms.has(bare(t)) ? [{ item, index }] : []))))
    .map((x) => ({ ...x, rank: (changes.gap.has(`${x.item.id} ${bare(x.item.words[x.index][0])}`) ? -8 : 0) + (four(x.item, x.index) ? 0 : 6) + (x.item.gap?.index === x.index ? 0 : 1) + Math.min(4, at.get(x.item.id) - e.i) })).sort((a, b) => a.rank - b.rank);
  const edges = entries.map(places);
  const owner = new Map(); // item id → entry index
  const won = new Map();
  for (const limit of [5, 99]) entries.forEach((e, k) => {
    if (won.has(k)) return;
    const tried = new Set();
    const take = (n) => { for (const x of edges[n]) { if (x.rank > limit || tried.has(x.item.id)) continue; tried.add(x.item.id); const o = owner.get(x.item.id); if (o === undefined || take(o)) { owner.set(x.item.id, n); won.set(n, x); return true; } } return false; };
    take(k);
  });
  let moved = 0;
  for (const item of pack.items) {
    const n = owner.get(item.id);
    let index = n !== undefined ? won.get(n).index : item.gap?.index;
    if (n === undefined && added.includes(item)) index = item.words.map((w, i) => i).filter((i) => item.words[i][1] && four(item, i)).concat(item.words.every((w, i) => !w[1] || !four(item, i)) ? item.words.map((w, i) => i).filter((i) => item.words[i][1] && choicesFor(item, i).length >= 2) : []).sort((a, b) => hash(`${item.id}${a}`) - hash(`${item.id}${b}`))[0];
    if (index === undefined) continue;
    if (item.gap && item.gap.index !== index) moved++;
    if (!item.words[index][1]) continue; // a gap in a phrase: as it was
    const list = choicesFor(item, index);
    const word = item.words[index][0], end = word.match(/[^\p{L}\p{M}\p{N}']+$/u)?.[0] ?? "", up = /^\p{Lu}/u.test(word) && index === 0;
    if (!list.length) { problems.push(`${item.id}: no wrong choices for "${word}"`); continue; }
    item.gap = { index, options: shuffled([word, ...list.map((o) => (up ? cap(clean(o)) : clean(o)) + end)], item.id) };
  }
  for (const item of added) if (item.gap && item.gap.options.length < 3) delete item.gap;
  // ---- accept lists, concepts, notes ----
  for (const [where, add] of changes.accept) { const [task, n] = where.split(" "); const part = pack.tasks.find((t) => t.id === task)?.parts[Number(n) - 1]; if (!part) problems.push(`changes: accept ${where}`); else part.accept = [...new Set([...(add.startsWith("= ") ? [] : part.accept), ...add.replace(/^= /, "").split(" / ").map((x) => x.trim())])]; }
  for (const [id, value] of changes.concept) { const l = pack.lessons[lessonAt.get(id)]; const [pattern, line] = value.split(" :: "); if (!l) problems.push(`changes: no lesson ${id}`); else l.concept = { pattern: pattern.trim(), line: line.trim() }; }
  for (const [where, text] of changes.note) { const [lesson, lemma] = where.split(" "); const w = pack.lessons[lessonAt.get(lesson)]?.words.find((x) => x.lemma === lemma); if (!w) problems.push(`changes: no word ${where}`); else w.means = text; }
  writeFileSync(join(draft, "packs/it-a1.json"), `${JSON.stringify(pack)}\n`);
  // ---- what is left ----
  entries.forEach((e, k) => { const x = won.get(k); if (!x) notes.push(`no gap: ${e.key} [${[...e.forms].join("/")}] — ${edges[k].map((y) => y.item.id).slice(0, 4).join(" ")}`); else if (!four(x.item, x.index)) notes.push(`not four: ${e.key} — ${x.item.id} "${x.item.text}" «${x.item.words[x.index][0]}» ${choicesFor(x.item, x.index).join("/")}`); });
  console.log(`it-a1 draft: ${pack.items.length} sentences (${added.length} new), ${moved} gaps moved, ${[...won.values()].filter((x) => four(x.item, x.index)).length} of ${entries.length} words with a gap and four choices`);
  if (notes.length) console.log(`To look at (${notes.length}):\n  ${notes.join("\n  ")}`);
  if (problems.length) console.log(`Problems (${problems.length}):\n  ${problems.join("\n  ")}`);
}

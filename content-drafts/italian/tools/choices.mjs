// Wrong versions and gap choices a rule can make, so each is wrong Italian for a reason that always holds (an article of the other
// gender, a verb of another person beside its subject, a helper verb that verb never takes…). build.mjs uses them where the
// source gives none; whatever the source writes by hand comes first.

const strip = (t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, "");
const low = (t) => strip(t).toLocaleLowerCase();
const cap = (s) => s.replace(/^./u, (c) => c.toLocaleUpperCase());
const BOTH = new Set("responsabile capo comune insegnante collega nipote autista barista studente cantante ospite turista parente fine paziente cliente dentista giornalista atleta artista presidente volontario negoziante regista abitante conducente pediatra farmacista testimone dipendente protagonista elettricista morale capitale musicista vigile residente sindaco interprete".split(" "));
const FAMILY = new Set("madre padre fratello sorella marito moglie zio cugino figlio".split(" "));
const EITHER_AUX = new Set("correre cambiare finire cominciare salire scendere vivere passare crescere iniziare volare saltare aumentare continuare migliorare dovere potere volere servire mancare bruciare guarire toccare suonare bollire seguire nevicare piovere durare peggiorare diminuire".split(" "));
const DET = { il: "ms", lo: "ms", la: "fs", "i": "mp", gli: "mp", le: "fp", un: "ms", uno: "ms", una: "fs", del: "ms", dello: "ms", della: "fs", dei: "mp", degli: "mp", delle: "fp", al: "ms", allo: "ms", alla: "fs", ai: "mp", agli: "mp", alle: "fp", nel: "ms", nello: "ms", nella: "fs", nei: "mp", negli: "mp", nelle: "fp", sul: "ms", sullo: "ms", sulla: "fs", sui: "mp", sugli: "mp", sulle: "fp", dal: "ms", dallo: "ms", dalla: "fs", dai: "mp", dagli: "mp", dalle: "fp", questo: "ms", questa: "fs", questi: "mp", queste: "fp", quel: "ms", quella: "fs", quei: "mp", quelle: "fp", quegli: "mp", quello: "ms", mio: "ms", mia: "fs", miei: "mp", mie: "fp", tuo: "ms", tua: "fs", tuoi: "mp", tue: "fp", suo: "ms", sua: "fs", suoi: "mp", sue: "fp", nostro: "ms", nostra: "fs", nostri: "mp", nostre: "fp", vostro: "ms", vostra: "fs", vostri: "mp", vostre: "fp", molti: "mp", molte: "fp", tanti: "mp", tante: "fp", molta: "fs", tanta: "fs", troppi: "mp", troppe: "fp", troppa: "fs", pochi: "mp", poche: "fp", poca: "fs", tutti: "mp", tutte: "fp", quanti: "mp", quante: "fp", quanta: "fs", bel: "ms", bella: "fs", bei: "mp", belle: "fp", nessun: "ms", nessuna: "fs", altro: "ms", altra: "fs", altri: "mp", altre: "fp", primo: "ms", prima: "fs", stesso: "ms", stessa: "fs", buon: "ms", buona: "fs", buoni: "mp", buone: "fp", due: "?p", tre: "?p", quattro: "?p", cinque: "?p", sei: "?p", sette: "?p", otto: "?p", dieci: "?p", "ogni": "?s", "qualche": "?s", alcuni: "mp", alcune: "fp" };
const SWAP = { il: "la", lo: "la", la: "il", i: "le", gli: "le", le: "i", un: "una", uno: "una", una: "un", del: "della", della: "del", al: "alla", alla: "al", nel: "nella", nella: "nel", sul: "sulla", sulla: "sul", dal: "dalla", dalla: "dal", questo: "questa", questa: "questo", quel: "quella", quella: "quel", questi: "queste", queste: "questi", molti: "molte", molte: "molti", pochi: "poche", poche: "pochi", tanti: "tante", tante: "tanti", nello: "nella", dello: "della", allo: "alla", mio: "mia", mia: "mio", tuo: "tua", tua: "tuo", miei: "mie", mie: "miei", tuoi: "tue", tue: "tuoi", dei: "delle", delle: "dei", ai: "alle", alle: "ai", nei: "nelle", nelle: "nei", alcuni: "alcune", alcune: "alcuni" };
const SPLIT = { al: "a il", alla: "a la", ai: "a i", alle: "a le", agli: "a gli", allo: "a lo", nel: "in il", nella: "in la", nei: "in i", nelle: "in le", negli: "in gli", sul: "su il", sulla: "su la", sui: "su i", sulle: "su le", dal: "da il", dalla: "da la", dai: "da i", dalle: "da le", del: "di il", della: "di la", dei: "di i", delle: "di le" };
const PERSON = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 };
const FINITE = new Set(["present", "imperfect", "future", "conditional", "polite", "subjunctive", "command"]);

/** For a parsed sentence: what stands where. tokens: as build.mjs parses them, each with lemma, tense, person, number, agree. */
// about: lemma → { gloss, theme }, for choices told apart by meaning (A2 and B1; A1's are its own). Without it every choice is wrong by its form.
export function maker({ readings, seen, genderOf, kindOf, heavy, hash, misspelt = {}, about = null }) {
  const person = (tokens, i) => {
    // the subject said right before the verb (a pronoun, a name, a noun), with non, a pronoun or an adverb between
    let k = i - 1;
    while (k >= 0 && ["non", "mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "gli", "ne", "me", "te", "ce", "ve", "glielo", "gliela", "glieli", "gliele", "gliene", "anche", "sempre", "adesso", "oggi", "ieri"].includes(low(tokens[k].text)) && !(tokens[k].tense === "noun")) {
      const c = low(tokens[k].text);
      if (tokens[i].lemma?.endsWith("rsi") && ["mi", "ti", "ci", "vi"].includes(c)) return { mi: 0, ti: 1, ci: 3, vi: 4 }[c];
      k--;
    }
    const t = tokens[k];
    if (!t || /[.,!?:;]$/.test(t.text)) return null;
    const w = low(t.text);
    if (w in PERSON) return tokens[k - 1] && low(tokens[k - 1].text) === "e" ? null : /^(di|da|a|con|per|in)$/.test(low(tokens[k - 1]?.text ?? "")) ? null : PERSON[w];
    const back = low(tokens[k - 1]?.text ?? "");
    if (t.name) return back === "e" ? 5 : /^(di|da|a|con|per|in)$/.test(back) ? (tokens[k - 2]?.tense === "noun" ? null : null) : 2;
    if (t.tense === "noun") {
      const det = DET[back];
      const opens = det && (k - 1 === 0 || /[.,!?:;]$/.test(tokens[k - 2].text) || (DET[low(tokens[k - 2].text)] && (k - 2 === 0 || /[.,!?:;]$/.test(tokens[k - 3].text))));
      const joinedOpen = /^l'/.test(w) && (k === 0 || /[.,!?:;]$/.test(tokens[k - 1].text));
      return opens || joinedOpen ? (det?.endsWith("p") ? 5 : 2) : null;
    }
    return null;
  };
  const known = (form) => seen.has(form);
  const inside = (tokens) => new Set(tokens.map((t) => low(t.text)));
  const order = (list, seed) => [...new Set(list)].sort((a, b) => hash(seed + a) - hash(seed + b));
  const allOf = (form) => readings.get(form) ?? [];
  const FUNCTION = new Set("essere avere il lo a di in da e che".split(" "));

  /** What the words around a noun ask of it: "ms", "fp"…, or null when nothing marks it. */
  const asked = (tokens, i) => {
    for (let k = i - 1; k >= Math.max(0, i - 3); k--) {
      if (/[.,!?:;]$/.test(tokens[k].text)) return null;
      const d = DET[low(tokens[k].text)];
      if (d) return d;
      if (tokens[k].tense !== "adjective") return null;
    }
    return null;
  };

  /**
   * Choices told apart by meaning: words of the same kind in the same form, so the sentence stays Italian but no longer says the English
   * that stands above the gap. Never a word whose English is near the right one's, never one of the same theme, never a word that fits everywhere.
   */
  function others(tokens, i, seed, en) {
    const t = tokens[i], form = low(t.text), mine = about.get(t.lemma);
    const r = allOf(form).find((x) => x.lemma === t.lemma && x.tense === t.tense);
    if (!mine?.gloss || !r || r.clitic) return [];
    const used = inside(tokens);
    const letters = (g) => g.toLocaleLowerCase().split(/[^a-z']+/).filter((w) => w.length > 2 && !["the", "and", "for", "with", "somebody", "something"].includes(w));
    const english = letters(en), own = new Set(letters(mine.gloss));
    const near = (g) => letters(g).some((w) => own.has(w) || english.some((e) => e === w || (w.length > 3 && e.startsWith(w.slice(0, Math.max(4, w.length - 1))))));
    const agrees = (x) => (x.agree && r.agree ? x.agree.length === r.agree.length && x.agree.every((a) => r.agree.includes(a)) : !x.agree === !r.agree);
    const same = (x) => {
      if (x.lemma === t.lemma || x.joined !== r.joined || x.clitic || heavy.has(x.lemma) || EVERYWHERE.has(x.lemma) || FUNCTION.has(x.lemma)) return false;
      const it = about.get(x.lemma);
      if (!it?.gloss || near(it.gloss) || (it.theme === mine.theme && t.tense !== "adjective")) return false;
      if (NEAR.some((set) => set.has(x.lemma) && set.has(t.lemma))) return false;
      if (t.tense === "noun") return x.tense === "noun" && x.number === r.number && x.number !== "sp" && !BOTH.has(x.lemma) && genderOf.get(x.lemma) && genderOf.get(x.lemma) === genderOf.get(t.lemma) && starts(x.form ?? "") === starts(form);
      if (t.tense === "adjective") return x.tense === "adjective" && agrees(x) && !QUANTITY.has(x.lemma);
      return kindOf.get(x.lemma) === "verb" && x.tense === t.tense && (x.person ?? null) === (r.person ?? null) && x.lemma.endsWith("rsi") === t.lemma.endsWith("rsi") && (t.tense !== "participle" || form.at(-1) === x.form?.at(-1));
    };
    const starts = (w) => (/^([zy]|s[^aeiouàèéìòùh]|gn|ps)/.test(w) ? "lo" : /^[aeiouàèéìòùh]/.test(w) ? "l'" : "il");
    const pool = [...seen.keys()].filter((f) => { const all = allOf(f); return !used.has(f) && all.length && all.every((x) => same({ form: f, ...x })); });
    const out = [];
    for (const f of order(pool, seed)) { const g = about.get(allOf(f)[0].lemma).gloss; if (!out.some((o) => letters(o.g).some((w) => letters(g).includes(w)))) out.push({ f, g }); if (out.length === 3) break; }
    return out.map((o) => o.f);
  }

  /** Two choices told apart by meaning and one by its form, where there are such; the rest by form. */
  function choices(tokens, i, seed, en) {
    const byForm = formChoices(tokens, i, seed);
    if (!about || !en) return byForm;
    const t = tokens[i];
    if (!(t.tense === "noun" || t.tense === "adjective" || kindOf.get(t.lemma) === "verb")) return byForm;
    const meant = others(tokens, i, seed, en);
    const out = (byForm ?? []).slice(0, byForm && meant.length >= 2 ? 1 : 3 - Math.min(2, meant.length));
    for (const f of [...meant, ...(byForm ?? [])]) if (out.length < 3 && !out.includes(f)) out.push(f);
    return out.length === 3 ? out : byForm;
  }

  function formChoices(tokens, i, seed) {
    const t = tokens[i];
    const form = low(t.text);
    const used = inside(tokens);
    const r = allOf(form).find((x) => x.lemma === t.lemma && x.tense === t.tense);
    if (!r) return null;
    const take = (...lists) => { const out = []; for (const l of lists) for (const f of l) if (out.length < 3 && !out.includes(f) && !used.has(f)) out.push(f); return out.length === 3 ? out : null; };
    const forms = [...seen.keys()];
    if (t.tense === "noun") {
      const want = asked(tokens, i);
      if (!want || r.joined) return null;
      const bad = forms.filter((f) => {
        const all = allOf(f);
        return all.length && all.every((x) => x.tense === "noun" && !x.joined && !heavy.has(x.lemma) && !BOTH.has(x.lemma) && genderOf.get(x.lemma) && x.number !== "sp" && ((want[0] !== "?" && genderOf.get(x.lemma) !== want[0]) || x.number !== want[1]));
      });
      const sameNumber = bad.filter((f) => allOf(f).every((x) => x.number === want[1]));
      const own = bad.filter((f) => allOf(f).some((x) => x.lemma === t.lemma));
      return take(own, order(sameNumber, seed), order(bad, seed));
    }
    if (t.tense === "adjective" || t.tense === "superlative") {
      if (!r.agree) return null;
      const anchored = tokens.some((x, k) => k < i + 2 && (x.tense === "noun"));
      const clash = (x) => !QUANTITY.has(x.lemma) && x.agree && !x.agree.some((a) => r.agree.some((b) => (anchored ? a === b : a[1] === b[1])));
      const bad = forms.filter((f) => { const all = allOf(f); return all.length && all.every((x) => x.tense === "adjective" && clash(x) && !heavy.has(x.lemma)); });
      return take(bad.filter((f) => allOf(f).some((x) => x.lemma === t.lemma)), order(bad, seed));
    }
    if (kindOf.get(t.lemma) !== "verb") return null;
    const pure = forms.filter((f) => { const all = allOf(f); return all.length && all.every((x) => kindOf.get(x.lemma) === "verb" && !FUNCTION.has(x.lemma) && !x.clitic && !heavy.has(x.lemma)); });
    const mineFirst = (list) => [...order(list.filter((f) => allOf(f).some((x) => x.lemma === t.lemma)), seed), ...order(list.filter((f) => !allOf(f).some((x) => x.lemma === t.lemma)), seed)];
    const finite = pure.filter((f) => allOf(f).every((x) => FINITE.has(x.tense)));
    const infinitives = pure.filter((f) => allOf(f).every((x) => x.tense === "infinitive"));
    const own = forms.filter((f) => allOf(f).some((x) => x.lemma === t.lemma && !x.clitic));
    if (t.tense === "infinitive" || t.tense === "participle" || t.tense === "gerund") return r.clitic ? null : take(order(own.filter((f) => allOf(f).every((x) => FINITE.has(x.tense))), seed), order(finite, seed));
    const who = person(tokens, i);
    if (who !== null && !(t.lemma.endsWith("rsi") && ["mi", "ti", "ci", "vi"].includes(low(tokens[i - 1].text)))) {
      const other = (f) => allOf(f).every((x) => !FINITE.has(x.tense) || x.person !== who || x.tense === "command");
      return take(order(own.filter((f) => allOf(f).every((x) => kindOf.get(x.lemma) === "verb" && FINITE.has(x.tense)) && other(f)), seed), order(finite.filter(other), seed));
    }
    return take(order(own.filter((f) => allOf(f).every((x) => x.tense === "infinitive")), seed), order(infinitives, seed));
  }

  function wrongs(tokens, text, seed) {
    const made = [];
    const put = (rule, i, to, n = 1) => {
      const words = tokens.map((t) => t.text);
      const last = words[i + n - 1];
      const end = last.match(/[.,!?…:;"]+$/u)?.[0] ?? "";
      const upper = /^\p{Lu}/u.test(words[i]) && (i === 0 || /[.!?]$/.test(words[i - 1]));
      words.splice(i, n, ...(to === "" ? [] : [(upper ? cap(to) : to) + end]));
      if (to === "" && upper && words[i]) words[i] = cap(words[i]);
      made.push([rule, words.join(" ")]);
    };
    tokens.forEach((t, i) => {
      const w = low(t.text);
      const next = tokens[i + 1];
      const after = tokens[i + 2];
      if (t.chunk) return;
      const noun = next?.tense === "noun" && !next.chunk ? next : null;
      const readingOf = (x) => allOf(low(x.text)).find((y) => y.lemma === x.lemma && y.tense === x.tense);
      if (SPLIT[w] && next && !next.chunk && t.tense !== "noun" && (noun || after?.tense === "noun")) put("split", i, SPLIT[w]);
      if (SWAP[w] && noun && !readingOf(noun)?.joined && !BOTH.has(noun.lemma) && t.tense !== "noun" && noun.lemma !== "uovo" && !/^(mio|tuo|suo|nostro|vostro)$/.test(t.lemma ?? "")) put("article", i, SWAP[w]);
      if (t.tense === "adjective" && /[oaie]$/.test(w) && !QUANTITY.has(t.lemma)) {
        const r = readingOf(t);
        const near = tokens[i - 1]?.tense === "noun" || (noun && !BOTH.has(noun.lemma)) || (tokens.slice(0, i).some((x) => x.tense === "noun" && !BOTH.has(x.lemma)) && tokens.slice(0, i).some((x) => x.lemma === "essere"));
        const base = allOf(w).length;
        if (r?.agree?.length === 1 && near && base) { const to = { ms: ["fs"], fs: ["ms"], mp: ["fp"], fp: ["mp"] }[r.agree[0]][0]; const f = [...readings.entries()].find(([, rs]) => rs.some((x) => x.lemma === t.lemma && x.tense === "adjective" && x.agree?.length === 1 && x.agree[0] === to)); if (f) put("agree", i, f[0]); }
        else if (r?.agree?.length === 2 && near) { const f = [...readings.entries()].find(([, rs]) => rs.some((x) => x.lemma === t.lemma && x.tense === "adjective" && x.agree?.length === 2 && x.agree[0][1] !== r.agree[0][1])); if (f) put("agree", i, f[0]); }
      }
      if (t.tense === "participle" && !t.chunk) {
        const k = [i - 1, i - 2].find((x) => tokens[x] && !tokens[x].chunk && ["avere", "essere"].includes(tokens[x].lemma));
        if (k !== undefined && !EITHER_AUX.has(t.lemma) && !tokens.slice(0, k).some((x) => low(x.text) === "si")) {
          const to = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono", sono: "ho", sei: "hai", è: "ha", siamo: "abbiamo", siete: "avete", avevo: "ero", aveva: "era", avevamo: "eravamo", avevano: "erano", avevi: "eri", ero: "avevo", era: "aveva", eravamo: "avevamo", erano: "avevano", eri: "avevi" }[low(tokens[k].text)];
          if (low(tokens[k].text) === "ha" && person(tokens, k) === null) return; // "È timbrato il biglietto?" is right
          const passive = tokens[k].lemma === "essere" && tokens[k - 1]?.lemma !== "essere" && !INTRANS.has(t.lemma) && !t.lemma.endsWith("rsi");
          const plural = low(tokens[k].text) === "sono" && /[ie]$/.test(w);
          if (to && !passive) put("aux", k, plural ? "hanno" : to);
        }
      }
      // "spero che è": the everyday verb where the congiuntivo belongs
      if (t.tense === "subjunctive" && (/^spero-/.test(seed) || !tokens.some((x) => ["credere", "pensare", "sperare", "parere", "sembrare", "augurarsi", "dubitare", "immaginare"].includes(x.lemma) || x.chunk === "mi-auguro"))) { const f = [...readings.entries()].find(([form, rs]) => rs.some((x) => x.lemma === t.lemma && x.tense === "present" && x.person === t.person) && form !== w); if (f) put("mood", i, f[0]); }
      if (FINITE.has(t.tense) && kindOf.get(t.lemma) === "verb" && t.tense !== "subjunctive" && t.tense !== "command" && t.tense !== "polite") {
        const who = person(tokens, i);
        const own = low(tokens[i - 1]?.text ?? "");
        // "mi sente" is right Italian (he hears me): where the pronoun says who, it is the pronoun that goes wrong
        if (t.lemma.endsWith("rsi") && ["mi", "ti", "ci", "vi"].includes(own)) put("reflexive", i - 1, "si");
        else if (who !== null) {
          const to = { 0: 2, 1: 2, 2: 0, 3: 5, 4: 1, 5: 2 }[who];
          const f = [...readings.entries()].find(([form, rs]) => rs.some((x) => x.lemma === t.lemma && x.tense === t.tense && x.person === to) && !rs.some((x) => x.lemma === t.lemma && x.tense === t.tense && x.person === who) && !form.includes("'"));
          if (f) put("person", i, f[0]);
        }
      }
      if (["il", "la", "i", "le"].includes(w) && /^(mio|tuo|suo|nostro|vostro)$/.test(next?.lemma ?? "") && after?.tense === "noun" && !next.chunk && !(FAMILY.has(after.lemma) && /^(la|il)$/.test(w))) put("possessive", i, "");
      if (/^(mio|tuo|suo|nostro|vostro)$/.test(t.lemma ?? "") && next && FAMILY.has(next.lemma) && !DET[low(tokens[i - 1]?.text ?? "")]) { const g = { ms: "il", fs: "la" }[DET[w]]; const prev = low(tokens[i - 1]?.text ?? ""); if (g && !["a", "di", "da", "in", "su"].includes(prev)) put("family", i, `${g} ${w}`); }
      if ((/^(molti|molte|tanti|tante|pochi|poche|troppi|troppe|quanti|quante|alcuni|alcune)$/.test(w) || (t.lemma && /^(due|tre|quattro|cinque|sei|sette|otto|nove|dieci|venti|trenta|cento)$/.test(w))) && noun && readingOf(noun)?.number === "p") { const f = allOf(low(noun.text)).length && [...readings.entries()].find(([, rs]) => rs.some((x) => x.lemma === noun.lemma && x.tense === "noun" && x.number === "s" && !x.joined)); if (f) put("number", i + 1, f[0]); }
      if (t.tense === "infinitive" && tokens[i - 1] && ["potere", "volere", "dovere", "sapere"].includes(tokens[i - 1].lemma) && FINITE.has(tokens[i - 1].tense) && !allOf(w).some((x) => x.clitic)) { const f = [...readings.entries()].find(([form, rs]) => rs.some((x) => x.lemma === t.lemma && x.tense === "present" && x.person === (tokens[i - 1].person ?? 0)) && !form.includes("'")); if (f) put("modal", i, f[0]); }
      if (t.lemma === "lo" && next && FINITE.has(next.tense) && !next.chunk && !/[.,!?]$/.test(t.text) && !["ho", "hai", "ha", "abbiamo", "avete", "hanno"].includes(low(next.text))) put("clitic", i, `${strip(next.text).toLocaleLowerCase()} ${w}`, 2);
      if (i > 0 && FINITE.has(t.tense) && !["command", "polite"].includes(t.tense) && kindOf.get(t.lemma) === "verb" && t.lemma !== "essere" && !t.lemma.endsWith("rsi") && !/\?/.test(text) && !["mi", "ti", "si", "ci", "vi", "lo", "la", "li", "le", "ne", "gli"].includes(low(tokens[i - 1]?.text ?? "")) && tokens.filter((x) => FINITE.has(x.tense)).length < 3) put("infinitive", i, t.lemma);
      if (["mi", "ti"].includes(w) && next && !next.lemma?.endsWith("rsi") && FINITE.has(next.tense) && !next.chunk && !/[.,!?]$/.test(t.text)) put("strong", i, { mi: "me", ti: "te" }[w]);
      if (w === "gli" && t.lemma === "gli" && next && FINITE.has(next.tense)) put("strong", i, "lui");
      if (w === "non" && next && !/[.,!?]$/.test(t.text)) put("non", i, "no");
      if (t.tense === "future" && /er(ò|ai|à|emo|ete|anno)$/.test(w) && /are$/.test(t.lemma) && !["dare", "fare", "stare", "andare"].includes(t.lemma) && !/h?er/.test(w.slice(0, 0))) { const f = t.lemma.slice(0, -1) + w.match(/(ò|ai|à|emo|ete|anno)$/)[0]; if (!readings.has(f)) put("future", i, f); }
      const inside = i > 0 && !/[.,!?:;]$/.test(tokens[i - 1].text); // at the start "E una promessa" is right Italian: and a promise
      if (w === "è" && t.lemma === "essere" && inside) put("accent", i, "e");
      if (inside && t.lemma === "avere" && { ho: 1, hai: 1, ha: 1, hanno: 1 }[w]) put("h", i, w.slice(1));
      if (Object.hasOwn(misspelt, w) && !t.chunk) put("spelling", i, misspelt[w]);
      if (t.name && PLACES.has(strip(t.text)) && low(tokens[i - 1]?.text ?? "") === "a" && !tokens[i - 1].chunk) put("city", i - 1, "in");
    });
    const WEIGHT = { mood: 0, future: 0, aux: 0, clitic: 0, modal: 1, family: 1, person: 1, reflexive: 1, possessive: 2, agree: 2, number: 2, article: 3, split: 4, city: 5, strong: 3.5, accent: 5.5, h: 5.6, non: 6, infinitive: 6.5, spelling: 7 };
    const out = [];
    const firm = made.some(([rule]) => rule !== "infinitive") ? made.filter(([rule]) => rule !== "infinitive") : made;
    for (const [rule, w] of firm.sort((a, b) => WEIGHT[a[0]] - WEIGHT[b[0]] || hash(seed + a[1]) - hash(seed + b[1]))) if (w !== text && !out.some((o) => o[0] === rule || o[1].toLocaleLowerCase() === w.toLocaleLowerCase())) out.push([rule, w]);
    return out.map((o) => o[1]);
  }
  return { choices, wrongs };
}
const QUANTITY = new Set("lo il uno mio tuo suo nostro vostro questo quello quanto quale alcuno tutto molto poco tanto altro troppo primo secondo terzo quarto quinto mezzo stesso".split(" "));
const INTRANS = new Set("andare venire uscire tornare arrivare partire essere stare restare rimanere nascere morire entrare diventare cadere succedere piacere riuscire".split(" "));
const PLACES = new Set("Roma Milano Torino Genova Venezia Verona Trieste Bologna Firenze Pisa Siena Perugia Napoli Bari Palermo Catania Cagliari Trento Ancona Lecce Lugano Bellinzona Dublino Londra Tokyo".split(" "));
// Words that go with nearly everything, or say nearly the same: no choice by meaning.
const EVERYWHERE = new Set("fare prendere mettere dare portare stare andare venire volere potere dovere sapere sembrare diventare restare rimanere trovare lasciare tenere passare usare cercare guardare vedere sentire ascoltare dire parlare chiamare avere essere finire cominciare iniziare piacere servire bisognare riuscire tornare arrivare succedere provare bello buono bravo carino brutto grande piccolo nuovo vecchio giusto vero importante interessante perfetto possibile cosa tipo parte modo volta punto posto problema persona gente idea momento caso fatto esempio favore genere".split(" "));
const NEAR = [
  "panorama paesaggio vista", "viaggio gita vacanza giro escursione", "casa appartamento", "strada via", "negozio supermercato mercato", "regalo sorpresa", "cena pranzo colazione pasto", "ragazzo bambino figlio uomo", "ragazza bambina figlia donna", "amico compagno collega vicino", "lavoro mestiere professione impiego ufficio", "errore sbaglio colpa", "paura ansia preoccupazione", "stanco stressato nervoso", "tranquillo calmo rilassante rilassato", "felice contento allegro soddisfatto sereno", "triste deluso", "gentile simpatico educato disponibile", "facile semplice comodo", "difficile complicato faticoso", "stupendo meraviglioso fantastico straordinario splendido magnifico emozionante indimenticabile divertente", "antico tradizionale tipico storico", "veloce rapido", "pulito ordinato", "caldo bollente", "freddo fresco", "notizia informazione articolo messaggio", "storia racconto trama romanzo libro", "domanda richiesta", "consiglio suggerimento parere opinione", "accordo contratto", "medico dottore specialista", "medicina pastiglia sciroppo", "mangiare assaggiare cucinare", "comprare ordinare acquistare pagare", "preparare organizzare", "aiutare salvare", "rompere rovinare", "aggiustare riparare", "conoscere incontrare presentare", "partire viaggiare", "camminare passeggiare correre", "pensare credere sperare immaginare ricordare", "scegliere decidere preferire", "pulire lavare", "spiegare raccontare descrivere", "imparare studiare", "lezione corso classe scuola", "festa evento concerto spettacolo", "soldi denaro prezzo conto", "bicicletta macchina moto", "treno autobus tram aereo volo", "città paese quartiere zona", "piazza strada via", "mare spiaggia costa", "montagna collina bosco", "cibo piatto ricetta", "sera notte serata", "giorno giornata", "mattina mattinata", "tempo periodo momento epoca", "futuro progetto sogno",
].map((x) => new Set(x.split(" ")));

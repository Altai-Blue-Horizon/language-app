// Italian word forms for the draft builder: every form of a verb, noun or adjective, with its tense and a word-for-word English
// gloss. Only a help for writing (which dictionary form is this word, has its tense been taught, what is its literal English):
// nothing here reaches the app.

export const bare = (text) => text.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}']+$/gu, "").replace(/'$/u, "'").toLocaleLowerCase();

const PRESENT = {
  essere: "sono sei è siamo siete sono", avere: "ho hai ha abbiamo avete hanno", fare: "faccio fai fa facciamo fate fanno", andare: "vado vai va andiamo andate vanno",
  venire: "vengo vieni viene veniamo venite vengono", stare: "sto stai sta stiamo state stanno", dare: "do dai dà diamo date danno", dire: "dico dici dice diciamo dite dicono",
  uscire: "esco esci esce usciamo uscite escono", bere: "bevo bevi beve beviamo bevete bevono", potere: "posso puoi può possiamo potete possono",
  volere: "voglio vuoi vuole vogliamo volete vogliono", dovere: "devo devi deve dobbiamo dovete devono", sapere: "so sai sa sappiamo sapete sanno",
  tenere: "tengo tieni tiene teniamo tenete tengono", rimanere: "rimango rimani rimane rimaniamo rimanete rimangono", scegliere: "scelgo scegli sceglie scegliamo scegliete scelgono",
  togliere: "tolgo togli toglie togliamo togliete tolgono", accogliere: "accolgo accogli accoglie accogliamo accogliete accolgono", sciogliere: "sciolgo sciogli scioglie sciogliamo sciogliete sciolgono", raccogliere: "raccolgo raccogli raccoglie raccogliamo raccogliete raccolgono", salire: "salgo sali sale saliamo salite salgono",
  spegnere: "spengo spegni spegne spegniamo spegnete spengono", sedersi: "siedo siedi siede sediamo sedete siedono", morire: "muoio muori muore moriamo morite muoiono",
  riuscire: "riesco riesci riesce riusciamo riuscite riescono", piacere: "piaccio piaci piace piacciamo piacete piacciono", proporre: "propongo proponi propone proponiamo proponete propongono",
  rifare: "rifaccio rifai rifà rifacciamo rifate rifanno", mantenere: "mantengo mantieni mantiene manteniamo mantenete mantengono", ottenere: "ottengo ottieni ottiene otteniamo ottenete ottengono",
  sostenere: "sostengo sostieni sostiene sosteniamo sostenete sostengono", trattenere: "trattengo trattieni trattiene tratteniamo trattenete trattengono", appartenere: "appartengo appartieni appartiene apparteniamo appartenete appartengono",
  ridurre: "riduco riduci riduce riduciamo riducete riducono", cuocere: "cuocio cuoci cuoce cuociamo cuocete cuociono", parere: "- - pare - - paiono", accadere: "- - accade - - accadono", rivolgersi: "rivolgo rivolgi rivolge rivolgiamo rivolgete rivolgono",
  intervenire: "intervengo intervieni interviene interveniamo intervenite intervengono", riuscirsi: "- - - - - -",
  convenire: "- - conviene - - convengono", tradurre: "traduco traduci traduce traduciamo traducete traducono", produrre: "produco produci produce produciamo producete producono",
};
const STEM_FUT = {
  sostenere: "sosterr", trattenere: "tratterr", appartenere: "apparterr", ridurre: "ridurr", parere: "parr", accadere: "accadr", intervenire: "interverr", cuocere: "cuocer",
  essere: "sar", avere: "avr", sciare: "scier", fare: "far", andare: "andr", venire: "verr", stare: "star", dare: "dar", dire: "dir", bere: "berr", potere: "potr", volere: "vorr", dovere: "dovr", sapere: "sapr",
  vedere: "vedr", vivere: "vivr", tenere: "terr", rimanere: "rimarr", rifare: "rifar", mantenere: "manterr", ottenere: "otterr", proporre: "proporr", tradurre: "tradurr", produrre: "produrr", rivedere: "rivedr", convenire: "converr",
};
const STEM_IMP = { ridurre: "riduce", fare: "face", dire: "dice", bere: "beve", rifare: "riface", proporre: "propone", tradurre: "traduce", produrre: "produce" };
const PART = {
  riconoscere: "riconosciuto", nascondere: "nascosto", nascondersi: "nascosto", concedersi: "concesso", raggiungere: "raggiunto", distrarre: "distratto", svolgere: "svolto", stupirsi: "stupito", spaventarsi: "spaventato",  offendere: "offeso", offendersi: "offeso", diffondere: "diffuso", diffondersi: "diffuso", apprendere: "appreso", riprendere: "ripreso", coinvolgere: "coinvolto", riassumere: "riassunto", correggere: "corretto", interrompere: "interrotto", ridurre: "ridotto", rimpiangere: "rimpianto",
  commuoversi: "commosso", commuovere: "commosso", sospendere: "sospeso", promuovere: "promosso", permettere: "permesso", ammettere: "ammesso", rivolgersi: "rivolto", intervenire: "intervenuto", accorgersi: "accorto", parere: "parso", sorprendere: "sorpreso", ripetersi: "ripetuto", esprimere: "espresso", distrarsi: "distratto", comprendere: "compreso", rendersi: "reso", rendere: "reso",
  essere: "stato", fare: "fatto", dire: "detto", bere: "bevuto", vedere: "visto", leggere: "letto", scrivere: "scritto", prendere: "preso", mettere: "messo", chiudere: "chiuso", aprire: "aperto", spendere: "speso",
  perdere: "perso", chiedere: "chiesto", rispondere: "risposto", venire: "venuto", correre: "corso", scegliere: "scelto", rompere: "rotto", succedere: "successo", rimanere: "rimasto", vivere: "vissuto", nascere: "nato",
  morire: "morto", offrire: "offerto", decidere: "deciso", accendere: "acceso", spegnere: "spento", vincere: "vinto", piangere: "pianto", promettere: "promesso", permettere: "permesso", scendere: "sceso", conoscere: "conosciuto",
  togliere: "tolto", raccogliere: "raccolto", accogliere: "accolto", ridere: "riso", sorridere: "sorriso", discutere: "discusso", smettere: "smesso", crescere: "cresciuto", muovere: "mosso", coprire: "coperto", scoprire: "scoperto", piacere: "piaciuto",
  rifare: "rifatto", proporre: "proposto", dipingere: "dipinto", condividere: "condiviso", iscriversi: "iscritto", soffrire: "sofferto", tradurre: "tradotto", produrre: "prodotto", friggere: "fritto", cuocere: "cotto", aggiungere: "aggiunto", raggiungere: "raggiunto", difendere: "difeso", descrivere: "descritto", correggere: "corretto", risolvere: "risolto", dividere: "diviso", chiudersi: "chiuso", mettersi: "messo", rompersi: "rotto", rivedere: "rivisto", convincere: "convinto", esprimere: "espresso", dipendere: "dipeso", deludere: "deluso", stringere: "stretto", interrompere: "interrotto", sciogliere: "sciolto", perdersi: "perso", ammettere: "ammesso", distruggere: "distrutto", costruire: "costruito", prendersi: "preso", sedersi: "seduto", riassumere: "riassunto", assumere: "assunto",
};
// Present subjunctive where it isn't the present's io form with -a: also the polite imperative.
const SUBJ = { fare: "faccia faccia faccia facciamo facciate facciano", rifare: "rifaccia rifaccia rifaccia rifacciamo rifacciate rifacciano", essere: "sia sia sia siamo siate siano", avere: "abbia abbia abbia abbiamo abbiate abbiano", stare: "stia stia stia stiamo stiate stiano", dare: "dia dia dia diamo diate diano", sapere: "sappia sappia sappia sappiamo sappiate sappiano", dovere: "debba debba debba dobbiamo dobbiate debbano", andare: "vada vada vada andiamo andiate vadano", venire: "venga venga venga veniamo veniate vengano", uscire: "esca esca esca usciamo usciate escano", riuscire: "riesca riesca riesca riusciamo riusciate riescano" };
const IMP_TU = { fare: "fa'", dire: "di'", dare: "da'", stare: "sta'", andare: "va'", avere: "abbi", essere: "sii" };
const ISC = new Set("finire capire preferire pulire spedire costruire unire gestire guarire proibire suggerire colpire trasferirsi trasferire sparire restituire condire inserire riferire fornire stupire punire chiarire ferire ferirsi tradire arricchire distribuire reagire digerire agire seguire".split(" ").filter((v) => v !== "seguire"));

const EN_PP = { be: "been", have: "had", do: "done", make: "made", go: "gone", come: "come", say: "said", see: "seen", read: "read", write: "written", take: "taken", put: "put", close: "closed", open: "opened", spend: "spent", lose: "lost", ask: "asked", run: "run", choose: "chosen", break: "broken", leave: "left", give: "given", get: "got", find: "found", eat: "eaten", drink: "drunk", sleep: "slept", feel: "felt", hear: "heard", tell: "told", teach: "taught", know: "known", meet: "met", buy: "bought", sell: "sold", pay: "paid", win: "won", think: "thought", fall: "fallen", grow: "grown", sing: "sung", swim: "swum", send: "sent", stay: "stayed", live: "lived", wear: "worn", bring: "brought", build: "built", forget: "forgotten", keep: "kept", hurt: "hurt", hold: "held", cut: "cut", lend: "lent", understand: "understood", die: "died", become: "become", drive: "driven", cost: "cost", begin: "begun", sit: "sat", lie: "lain", show: "shown", speak: "spoken", wake: "woken", fly: "flown", throw: "thrown", catch: "caught", rise: "risen", hide: "hidden", "be born": "been born", cook: "cooked", let: "let", steal: "stolen", burn: "burnt", "get up": "got up", freeze: "frozen", quit: "quit", strike: "struck", burst: "burst", forgive: "forgiven", shake: "shaken", beat: "beaten", fight: "fought", lead: "led", shoot: "shot", hang: "hung", sweep: "swept", mean: "meant", spread: "spread", set: "set", stand: "stood", stick: "stuck", "find out": "found out", "give back": "given back", "give up": "given up", "take up": "taken up", "go on": "gone on", "look for": "looked for" };
const pp = (base) => {
  const [head, ...rest] = base.split(" ");
  const done = EN_PP[base] ?? (EN_PP[head] ? [EN_PP[head], ...rest].join(" ") : null);
  if (done) return done;
  const past = /e$/.test(head) ? `${head}d` : /[^aeiou]y$/.test(head) ? `${head.slice(0, -1)}ied` : /^(stop|plan|chat|drop|prefer|travel|admit|permit|slip|regret|hug|cancel|enrol)$/.test(head) ? `${head}${head.at(-1)}ed` : `${head}ed`;
  return [past, ...rest].join(" ");
};
export const ing = (base) => {
  const [head, ...rest] = base.split(" ");
  const form = /ie$/.test(head) ? `${head.slice(0, -2)}ying` : /[^eoy]e$/.test(head) && head !== "be" ? `${head.slice(0, -1)}ing` : /^(stop|plan|chat|drop|swim|run|get|put|cut|sit|win|begin|travel|let|quit|forget|slip|hug|cancel|enrol)$/.test(head) ? `${head}${head.at(-1)}ing` : `${head}ing`;
  return [form, ...rest].join(" ");
};
const third = (base) => {
  const [head, ...rest] = base.split(" ");
  const form = head === "be" ? "is" : head === "have" ? "has" : /(s|sh|ch|x|o)$/.test(head) ? `${head}es` : /[^aeiou]y$/.test(head) ? `${head.slice(0, -1)}ies` : `${head}s`;
  return [form, ...rest].join(" ");
};
const PAST = { eat: "ate", go: "went", come: "came", see: "saw", take: "took", do: "did", give: "gave", write: "wrote", speak: "spoke", know: "knew", drink: "drank", begin: "began", sing: "sang", swim: "swam", run: "ran", wear: "wore", break: "broke", wake: "woke", forget: "forgot", choose: "chose", fall: "fell", grow: "grew", shake: "shook", drive: "drove", fly: "flew", throw: "threw", hide: "hid", show: "showed", rise: "rose", lie: "lay", become: "became", steal: "stole", freeze: "froze", forgive: "forgave" };
/** The plain past of an English verb: walk → walked, go → went. */
export const pastEn = (base) => { const [h, ...r] = base.split(" "); return [PAST[h] ?? pp(h), ...r].join(" "); };
const SIMPLE_PAST = { be: ["was", "were", "was", "were", "were", "were"], have: "had", want: "wanted", know: "knew", "have to": "had to", "be able to": "could", like: "liked", think: "thought", seem: "seemed", need: "needed", cost: "cost", hope: "hoped", wear: "wore", feel: "felt" };

/** A verb's English base: "to live (somewhere)" → "live". */
export const enBase = (gloss) => {
  const m = /^to ([^,;(:]+)/.exec(gloss);
  return m ? m[1].trim() : null;
};
export const isVerb = (lemma, gloss) => /^(potere|volere|dovere|sapere)$/.test(lemma) || (/(are|ere|ire|rsi|rre)$/.test(lemma) && /^to /.test(gloss ?? ""));

const SUBJECTS = ["I", "you", "he/she", "we", "you", "they"];

/** Every form of a verb: [{ form, tense, person, gloss, plain }]; plain: the gloss when its subject is said beside it. */
export function verbForms(lemma, gloss) {
  const base = { potere: "be able to", dovere: "have to", stare: "stay" }[lemma] ?? enBase(gloss) ?? lemma;
  const en = { potere: "can", dovere: "must" }[lemma] ?? base;
  const out = [];
  const refl = /rsi$/.test(lemma);
  const inf = refl ? lemma.replace(/si$/, "e").replace(/rre$/, "rre") : lemma;
  const infinitive = inf.endsWith("e") ? inf : `${inf}e`;
  const stem = infinitive.replace(/(are|ere|ire|rre)$/, "");
  const kind = infinitive.endsWith("rre") ? "ere" : infinitive.slice(-3);
  const pick = (table) => table[lemma] ?? table[infinitive];
  const add = (form, tense, person, gl, plain = gl) => { if (form && form !== "-") out.push({ form, lemma, tense, person, gloss: gl, plain }); };
  const soft = (s, end) => {
    if (kind === "are" && /[cg]$/.test(s) && /^[ie]/.test(end)) return s + "h" + end;
    if (kind === "are" && /i$/.test(s) && /^i/.test(end)) return (/^(sci|inv|av)/.test(s) && end === "i" && s === "sci" ? s : s.slice(0, -1)) + end;
    if (kind === "are" && /[cg]i$/.test(s) && /^e/.test(end)) return s.slice(0, -1) + end;
    return s + end;
  };
  // present
  let pres = pick(PRESENT)?.split(" ");
  if (!pres) {
    const isc = ISC.has(lemma) || ISC.has(infinitive);
    pres = kind === "are" ? ["o", "i", "a", "iamo", "ate", "ano"].map((e) => soft(stem, e))
      : kind === "ere" ? ["o", "i", "e", "iamo", "ete", "ono"].map((e) => stem + e)
        : isc ? ["isco", "isci", "isce", "iamo", "ite", "iscono"].map((e) => stem + e) : ["o", "i", "e", "iamo", "ite", "ono"].map((e) => stem + e);
  }
  const be = /^be\b/.test(base) ? ["am", "are", "is", "are", "are", "are"].map((x) => base.replace(/^be/, x)) : null;
  const modal = en !== base;
  pres.forEach((f, i) => {
    const verb = be ? be[i] : i === 2 && !modal ? third(en) : en;
    add(f, "present", i, `${SUBJECTS[i]} ${verb}`, verb);
  });
  // imperfect
  if (lemma === "essere") "ero eri era eravamo eravate erano".split(" ").forEach((f, i) => add(f, "imperfect", i, `${SUBJECTS[i]} ${SIMPLE_PAST.be[i]}`, SIMPLE_PAST.be[i]));
  else {
    const s = pick(STEM_IMP) ?? infinitive.replace(/re$/, "");
    ["vo", "vi", "va", "vamo", "vate", "vano"].forEach((e, i) => {
      const past = SIMPLE_PAST[base] instanceof Array || /^be /.test(base) ? base.replace(/^be/, SIMPLE_PAST.be[i]) : SIMPLE_PAST[base];
      out.push({ form: s + e, lemma, tense: "imperfect", person: i, gloss: `${SUBJECTS[i]} ${past ?? `used to ${base}`}`, plain: past ?? `used to ${base}`, during: past ?? `${SIMPLE_PAST.be[i]} ${ing(base)}` });
    });
  }
  // future, conditional
  const fs = pick(STEM_FUT) ?? (kind === "are" ? soft(stem, "er") : infinitive.slice(0, -1));
  ["ò", "ai", "à", "emo", "ete", "anno"].forEach((e, i) => add(fs + e, "future", i, `${SUBJECTS[i]} will ${base}`, `will ${base}`));
  const would = { potere: "could", dovere: "should", volere: "would like" }[lemma] ?? `would ${base}`;
  ["ei", "esti", "ebbe", "emmo", "este", "ebbero"].forEach((e, i) => add(fs + e, "conditional", i, `${SUBJECTS[i]} ${would}`, would));
  // participle
  const part = pick(PART) ?? (kind === "are" ? `${stem}ato` : kind === "ere" ? `${stem}uto` : `${stem}ito`);
  for (const e of ["o", "a", "i", "e"]) add(part.slice(0, -1) + e, "participle", null, pp(base));
  // gerund
  const gs = pick(STEM_IMP);
  add(gs ? `${gs.slice(0, -1)}endo` : kind === "are" ? `${stem}ando` : `${stem}endo`, "gerund", null, ing(base));
  // infinitive (a reflexive also as alzarmi, alzarti…)
  if (refl) for (const c of ["mi", "ti", "si", "ci", "vi"]) add(infinitive.slice(0, -1) + c, "infinitive", null, `to ${base}`);
  if (refl) add(infinitive, "infinitive", null, `to ${base}`);
  else add(infinitive, "infinitive", null, `to ${base}`);
  // subjunctive, which is the polite imperative too
  const subj = pick(SUBJ)?.split(" ") ?? (() => {
    if (kind === "are") { const s = soft(stem, "i"); const p = soft(stem, "iamo"); return [s, s, s, p, p.replace(/amo$/, "ate"), `${s}no`]; }
    const s = pres[0].replace(/o$/, "a");
    const last = pres[3]?.endsWith("amo") ? pres[3] : null;
    return [s, s, s, last, last?.replace(/amo$/, "ate"), pres[5] && pres[5] !== "-" ? pres[5].replace(/ono$/, "ano") : null];
  })();
  subj.forEach((f, i) => {
    if (i === 0) return;
    if (i === 2) add(f, "polite", i, base, base);
    const verb = modal ? en : be ? be[i] : i === 2 ? third(en) : en;
    add(f, "subjunctive", i, `${SUBJECTS[i]} ${verb}`, verb);
  });
  // informal imperative
  const tu = pick(IMP_TU) ?? (kind === "are" ? pres[2] : pres[1]);
  add(tu, "command", 1, base);
  // an infinitive or a command with a pronoun on it
  const CL = { mi: "me", ti: "you", lo: "it", la: "it", li: "them", le: "them", gli: "to him", ci: "us", vi: "you", ne: "some" };
  for (const [c, g] of Object.entries(CL)) {
    if (!refl) out.push({ form: infinitive.replace(/r?re$/, "r") + c, lemma, tense: "infinitive", person: null, gloss: `to ${base} ${g}`, plain: `to ${base} ${g}`, clitic: c });
    const short = { fare: "fam", dire: "dim", dare: "dam", stare: "stam", andare: "vac" }[lemma];
    const joined = short && c !== "gli" ? short.slice(0, -1) + c[0] + c : short ? short.slice(0, -1) + c : tu.replace(/'$/, "") + c;
    out.push({ form: joined, lemma, tense: "command", person: 1, gloss: `${base} ${g}`, plain: `${base} ${g}`, clitic: c });
    if (pres[3]) out.push({ form: pres[3] + c, lemma, tense: "command", person: 3, gloss: `let's ${base} ${g}`, plain: `let's ${base} ${g}`, clitic: c });
    if (pres[4]) out.push({ form: pres[4] + c, lemma, tense: "command", person: 4, gloss: `${base} ${g}`, plain: `${base} ${g}`, clitic: c });
  }
  return out;
}

export const pluralEn = (g) => {
  if (/^(piece|pair|round) of /.test(g)) return g.replace(/^\w+/, (w) => `${w}s`);
  const irregular = { craftsman: "craftsmen", rubbish: "rubbish", waste: "waste", evidence: "evidence", proof: "proof", lightning: "lightning", overtime: "overtime", "piece of news": "news", gossip: "gossip", way: "ways", person: "people", man: "men", woman: "women", child: "children", foot: "feet", tooth: "teeth", knife: "knives", life: "lives", leaf: "leaves", half: "halves", mouse: "mice", news: "news", luggage: "luggage", advice: "advice", information: "information", furniture: "furniture", homework: "homework", shelf: "shelves", housewife: "housewives" };
  if (irregular[g]) return irregular[g];
  const [last, ...front] = g.split(" ").reverse();
  if (irregular[last]) return [...front.reverse(), irregular[last]].join(" ");
  const p = /s$/.test(last) && !/ss$|us$/.test(last) ? last : /(ss|us|sh|ch|x)$/.test(last) ? `${last}es` : /[^aeiou]y$/.test(last) ? `${last.slice(0, -1)}ies` : `${last}s`;
  return [...front.reverse(), p].join(" ");
};
export const shortGloss = (gloss) => gloss.replace(/\([^)]*\)/g, "").split(/[;:,]/)[0].trim();

/** A noun's forms (its article says it's one), also written together with an article or preposition before a vowel. */
export function nounForms(lemma, gloss) {
  const g = shortGloss(gloss);
  const singular = [lemma];
  const plural = new Set();
  if (/[àèéìòù]$|[^aeiou]$|[^aeiou][^aeio]$/.test(lemma)) plural.add(lemma);
  else if (/ie$/.test(lemma)) { plural.add(lemma); plural.add(lemma.slice(0, -1)); }
  else if (/[cg]a$/.test(lemma)) { plural.add(`${lemma.slice(0, -1)}he`); plural.add(`${lemma.slice(0, -1)}hi`); }
  else if (/[cg]ia$/.test(lemma)) { plural.add(`${lemma.slice(0, -1)}e`); plural.add(`${lemma.slice(0, -2)}e`); }
  else if (/a$/.test(lemma)) { plural.add(`${lemma.slice(0, -1)}e`); plural.add(`${lemma.slice(0, -1)}i`); }
  else if (/io$/.test(lemma)) plural.add(lemma.slice(0, -1));
  else if (/[cg]o$/.test(lemma)) { plural.add(`${lemma.slice(0, -1)}hi`); plural.add(`${lemma.slice(0, -1)}i`); }
  else if (/[oe]$/.test(lemma)) plural.add(`${lemma.slice(0, -1)}i`);
  else plural.add(lemma);
  const out = [];
  const THE = { "l'": "the", "un'": "a", "dell'": "of the", "all'": "to the", "nell'": "in the", "dall'": "from the", "sull'": "on the", "quest'": "this", "quell'": "that", "d'": "of", "bell'": "nice", "buon'": "good", "c'": "there", "mezz'": "half an", "nessun'": "no" };
  for (const [forms, en] of [[singular, g], [[...plural], pluralEn(g)]]) for (const f of forms) {
    const number = plural.has(lemma) ? "sp" : forms === singular ? "s" : "p";
    out.push({ form: f, lemma, tense: "noun", number, gloss: en, plain: en });
    if (/^[aeiouàèéìòùh]/.test(f)) for (const [a, e] of Object.entries(THE)) out.push({ form: a + f, lemma, tense: "noun", joined: a, number, gloss: `${e} ${en}`, plain: `${e} ${en}` });
  }
  return out;
}

/** An adjective's forms: -o/-a/-i/-e (with -chi, -che), or -e/-i, and -issimo. */
export function adjectiveForms(lemma, gloss) {
  const g = shortGloss(gloss);
  const s = lemma.slice(0, -1);
  const f = new Set([lemma]);
  if (/[cg]o$/.test(lemma)) [`${s}a`, `${s}hi`, `${s}i`, `${s}he`].forEach((x) => f.add(x));
  else if (/io$/.test(lemma)) [`${s}a`, s, `${s}e`].forEach((x) => f.add(x));
  else if (/o$/.test(lemma)) [`${s}a`, `${s}i`, `${s}e`].forEach((x) => f.add(x));
  else if (/e$/.test(lemma)) f.add(`${s}i`);
  else if (/ista$/.test(lemma)) [`${s}i`, `${s}e`].forEach((x) => f.add(x));
  const two = /e$/.test(lemma);
  const agree = (form) => (two ? (form === lemma ? ["ms", "fs"] : ["mp", "fp"]) : /ista$/.test(lemma) ? (form === lemma ? ["ms", "fs"] : form.endsWith("i") ? ["mp"] : ["fp"]) : !/o$/.test(lemma) ? ["ms", "fs", "mp", "fp"] : form.endsWith("o") ? ["ms"] : form.endsWith("a") ? ["fs"] : form.endsWith("i") ? ["mp"] : ["fp"]);
  const out = [...f].map((form) => ({ form, lemma, tense: "adjective", agree: agree(form), gloss: g, plain: g }));
  const base = /[cg]o$/.test(lemma) ? `${s}h` : s.replace(/i$/, "");
  for (const e of ["o", "a", "i", "e"]) out.push({ form: `${base}issim${e}`, lemma, tense: "superlative", agree: [{ o: "ms", a: "fs", i: "mp", e: "fp" }[e]], gloss: `very ${g}`, plain: `very ${g}` });
  return out;
}

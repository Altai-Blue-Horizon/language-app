#!/usr/bin/env python3
"""Builds a level's pack and its side files from the written source.   python3 build.py a1
Source: ../source/<level>/*.txt, one file per unit, in file order. A line is one thing, its parts split by " | ":
  # unit <id> | <title>                         ~ a comment
  == <lesson id> | <title> | <theme> | <new letters, or ->
  w <lemma> | <short gloss> | <note> [| <word type>]    a new word (verbs in their -у form)
  p <phrase id> | <text> | <english> | <note>           a new phrase, learned whole
  c <pattern> | <rule line>                             the lesson's one grammar idea
  s <Kazakh> | <English> [| w=<wrong>; <wrong>] [| g=<gap word>: <option>; <option>] [| l=<literal>/<literal>]
       a word may name its headword where two fit: ал{алу}
  story <id> | <title>    l <who> | <Kazakh> | <English>    g <lemma> | <gloss>    q <question> | <right>; <wrong>; <wrong>
  task <id> | <prompt>    a <what it must say> | <accepted>; <accepted>    m <model answer>
  u <standard> | <Ulgii form> | <note> | <source or "to check">       a Bayan-Ulgii variant (extras, accepted answer)
  f <wrong> | <right> | <reason>                                      a typical mistake with its reason (extras)
What isn't written is derived: each word's headword (the analyser), the literal line, wrong versions, gaps, grammar ideas."""
import glob, json, os, re, sys, hashlib
from analyser import Analyser
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
LEVEL = sys.argv[1]
an_ = Analyser()
errors, notes, picked = [], [], []
EDGE = re.compile(r"^[^\w]+|[^\w]+$")
bare = lambda t: EDGE.sub("", t).lower()
BACK, FRONT = "аоұыяё", "әеөүіэ"
def an(tok):
    b = EDGE.sub("", tok); low = b.lower()
    r = an_(low)
    if not r and b[:1].isupper(): r = an_(b)
    return r
IRREGULAR = {"қорық": "қорқу", "қырқ": "қырқу"}
def infinitive(st):
    if st in IRREGULAR: return IRREGULAR[st]
    last = st[-1]
    if last in "ыі": return st[:-1] + "у"
    if last == "й": return st[:-1] + "ю"
    if last == "и": return st + "ю"
    if last in "қкп": return st[:-1] + {"қ": "ғ", "к": "г", "п": "б"}[last] + "у"  # шық- шығу, тап- табу
    return st + "у"
VERB = re.compile(r"<(v|vaux|vbser)>")
UNKNOWN = {"сапарлас": "таныс", "айтылым": "ауысым", "жазылым": "ауысым", "субтитр": "дәптер", "томаға": "бала", "тұғыр": "қатар", "шырға": "бала", "бүркітші": "әнші", "дереккөз": "сөз", "іс-шара": "бала", "қонақжайлық": "артықшылық", "қонақжайлығ": "артықшылығ", "уәж": "әзіл", "табло": "кино", "тыңдарман": "орман", "режиссёр": "дәптер", "костюм": "фильм", "кітапқұмар": "базар", "қолшам": "шам", "текемет": "билет", "күздеу": "көктеу", "тұсаукесер": "дәптер", "тұсау": "тау", "жеңге": "кесе", "шілдехана": "бала", "қонақасы": "қозы", "қонақкәде": "кесе", "үлкендік": "көлік", "сүйінші": "әнші", "слайд": "сайт", "қымбатшылық": "артықшылық", "фонарь": "өзен", "бейнеқоңырау": "қоңырау", "қолданба": "бала", "тойхана": "бала", "шамадан": "қазан", "құрылысшы": "балықшы", "жақпа": "бала", "таблетка": "бала", "кептеліс": "жеміс", "каталог": "аналог"}
EXACT = {"фестивалі": ("фестиваль", ["n", "px3sp", "nom"]), "қашаннан": ("қашан", ["prn", "abl"])}
UNKNOWN_VERBS = {"сұхбаттас": "таныс", "қорытындыла": "байла", "бронда": "байла", "кешеуілде": "сөйле", "сендес": "кездес", "сіздес": "кездес", "сақтан": "қуан", "күтін": "киін"}
def readings(tok):
    """[(headword, tags)] for a word as written."""
    if bare(tok) in EXACT: return [EXACT[bare(tok)]]
    for new, like in UNKNOWN.items():  # a word the analyser lacks is read as one it knows that takes the same endings
        if bare(tok).startswith(new): return [((new[:-1] + "қ" if new.endswith("ығ") else new) if l == like or l == like[:-1] + "қ" else l, g) for l, g in readings(bare(tok).replace(new, like, 1))]
    if LEVEL != "a1" and (m := re.fullmatch(r"(.+)(сайшы|сейші|саңызшы|сеңізші)", bare(tok))):  # why don't you: the if-form with -шы
        return [(l, ["v", "imp", "p2", "sg", "advice"]) for l, g in readings(m[1] + ("са" if "а" in m[2] else "се")) if "gna_cond" in g][:1]
    for new, like in UNKNOWN_VERBS.items():
        if bare(tok).startswith(new) and not bare(tok).startswith("сақтанд"): return [(new + "у" if l == like + "у" else l, g) for l, g in readings(bare(tok).replace(new, like, 1))]
    out = []
    for a in an(tok):
        first, *rest = a.split("+")
        lemma = first.split("<")[0]; tags = re.findall(r"<([^>]+)>", a)
        if lemma == "е" and "cop" in tags: lemma = "емес" if "neg" in tags else "еді" if "ifi" in tags else "екен" if "ger_past" in tags or "evid" in tags else lemma
        elif VERB.search(first): lemma = infinitive(lemma)
        if lemma == "жетісу" and "neg" in tags: lemma = "жетіспеу"
        if lemma == "тіктіру": lemma, tags = "тігу", tags + ["caus"]
        out.append((lemma.lower(), tags))
    if not out and LEVEL != "a1" and (m := re.fullmatch(r"(.{4,}?)(мын|мін|бын|бін|пын|пін|мыз|міз|быз|біз|пыз|піз)", bare(tok))):  # мүшесі-мін: I am, on an owned word
        out = [(l, [*g, "cop", "aor", "p1", "pl" if m[2].endswith("з") else "sg"]) for l, g in readings(m[1])]
    return out

# ---------- reading the source
units, letters_known = [], []
glossary, wtype, notes_of, chunks = {}, {}, {}, {}
ulgii, mistakes, dashes = [], [], []
NAMES = {"Астана", "Дана", "Арал"}
prior = {}
for lower in {"a2": ["a1"], "b1": ["a1", "a2"]}.get(LEVEL, []):
    p = json.load(open(f"{ROOT}/packs/kk-{lower}.json", encoding="utf8"))
    prior.setdefault("words", {}).update(p["words"]); prior.setdefault("chunks", {}).update(p["chunks"])
files = sorted(glob.glob(f"{ROOT}/source/{LEVEL}/*.txt"))
for path in files:
    unit = lesson = story = task = None
    for n, line in enumerate(open(path, encoding="utf8"), 1):
        line = line.strip()
        if not line or line.startswith("~"): continue
        at = f"{os.path.basename(path)}:{n}"
        kind, _, rest = line.partition(" "); f = [x.strip() for x in rest.split(" | ")]
        f = [x if n_ == 0 and kind in "sm" or kind == "l" and n_ == 1 else re.sub(r"\{[^}]*\}", "", x) for n_, x in enumerate(f)]
        try:
            if kind == "#":
                unit = dict(id=f[0].split(" ")[1], title=f[1], lessons=[], stories=[], tasks=[]); units.append(unit)
            elif kind == "==":
                lesson = dict(id=f[0], title=f[1], theme=f[2], letters=[] if f[3] == "-" else f[3].split(), words=[], phrases=[], concept=None, sents=[], at=at); unit["lessons"].append(lesson); story = task = None
            elif kind == "w":
                if f[0] in prior.get("words", {}): errors.append(f"{at} {f[0]} is taught at an earlier level")
                if f[0] in glossary: errors.append(f"{at} {f[0]} is taught twice")
                glossary[f[0]] = f[1]; notes_of[f[0]] = f[2]; wtype[f[0]] = f[3] if len(f) > 3 else ""; lesson["words"].append(f[0])
            elif kind == "p": chunks[f[0]] = dict(text=f[1], en=f[2], about=f[3]); lesson["phrases"].append(f[0])
            elif kind == "c": lesson["concept"] = dict(pattern=f[0], line=f[1])
            elif kind == "s":
                s = dict(kk=f[0], en=f[1], at=at)
                for x in f[2:]: s[x[0]] = x[2:]
                lesson["sents"].append(s)
            elif kind == "story": story = dict(id=f[0], title=f[1], lines=[], glossed={}, questions=[], at=at); unit["stories"].append(story)
            elif kind == "l": story["lines"].append(dict(who=f[0], kk=f[1], en=f[2], at=at))
            elif kind == "g": story["glossed"][f[0]] = f[1]
            elif kind == "q": story["questions"].append((f[0], [o.strip() for o in f[1].split(";")]))
            elif kind == "task": task = dict(id=f[0], prompt=f[1], parts=[], at=at); unit["tasks"].append(task)
            elif kind == "a":
                ways = [o.strip() for o in f[1].split(";")]
                # a part holds 12 ways at most, and the app reads a/b/c as three of them: the single words go together
                if len(ways) > 12: one = [x for x in ways if " " not in x]; ways = [x for x in ways if " " in x] + ["/".join(one[i:i + 6]) for i in range(0, len(one), 6)]
                task["parts"].append(dict(says=f[0], accept=ways))
            elif kind == "m": task["model"] = f[0]
            elif kind == "u": ulgii.append(dict(unit=unit["id"], standard=f[0], ulgii=f[1], note=f[2], source=f[3]))
            elif kind == "f": mistakes.append(dict(unit=unit["id"], wrong=f[0], right=f[1], reason=f[2]))
            else: errors.append(f"{at} unknown line: {line[:40]}")
        except IndexError: errors.append(f"{at} too few parts: {line[:60]}")
allgloss = {**prior.get("words", {}), **glossary}; allchunks = {**prior.get("chunks", {}), **chunks}

# ---------- a sentence's words, headwords and phrases
CHUNK = sorted(((re.findall(r"[\w-]+", c["text"].lower()), i) for i, c in allchunks.items()), key=lambda x: -len(x[0]))
NUM = "бір екі үш төрт бес алты жеті сегіз тоғыз он жиырма отыз қырық елу алпыс жетпіс сексен тоқсан жүз мың".split()
INFLECT = ("ayaq-kiim", "ashyq-hat", "qazaq-tili", "aua-raiy", "qazaqstan", "mongoliia", "baian-olgii")
unnamed = {}
CASE_END = r"([ндт][ыі]ң|[нд][ыі]|[ғгқк][ае]|[дт][ае]|[дтн][ае]н|[мбп]ен|[мбп][ыі]н|с[ыі]ң)?"
def parse(text, at, known=None, extra=(), usable=None):
    toks = text.split(); forced = {}
    clean = []
    for i, t in enumerate(toks):
        m = re.search(r"\{([^}]*)\}", t)
        if m: forced[i] = m.group(1); t = t.replace(m.group(0), "")
        clean.append(t)
    # a dash stands with the word before it
    merged, fmap = [], {}
    for i, t in enumerate(clean):
        if re.search(r"\w", t):
            if i in forced: fmap[len(merged)] = forced[i]
            merged.append(t)
        elif t == "—": merged[-1] += "—"
    if "—" in clean: dashes.append(" ".join(clean))
    toks = merged
    low = [bare(t) for t in toks]
    part = {}; used = []
    # whole phrases first, then a phrase whose last word carries an ending (аяқ киім-ді, ашық хат-ты)
    for seq, cid, whole in [(*c, True) for c in CHUNK] + [(*c, False) for c in CHUNK if c[1] in INFLECT]:
        if usable is not None and cid not in usable: continue
        if LEVEL != "a1" and cid == "al": continue  # ал is the verb, or while
        for i in range(len(low) - len(seq) + 1):
            if not (LEVEL != "a1" and cid == "bolmaidy" and not (i and low[i - 1].endswith(("уға", "уге", "юға", "юге")))) and (low[i:i + len(seq)] == seq if whole else low[i:i + len(seq) - 1] == seq[:-1] and low[i + len(seq) - 1].startswith(seq[-1])) and not any(j in part or j in fmap for j in range(i, i + len(seq))):
                for j in range(i, i + len(seq)): part[j] = cid
                if cid not in used: used.append(cid)
    words = []
    for i, t in enumerate(toks):
        if i in part: words.append((t, None, ["chunk:" + part[i]])); continue
        rs = readings(t); tags = []
        if LEVEL != "a1" and t[:1].isupper() and i not in fmap and any(re.fullmatch(n + CASE_END, low[i]) for n in ENGLISH): fmap[i] = ""  # Асан, Асанның: a name, whatever else it looks like
        if re.fullmatch(r"(\w)\1{3,}", low[i]): words.append((t, None, [])); continue  # a cat on the keyboard
        if LEVEL != "a1" and t in ("Ой,", "Ой!", "Ой…"): words.append((t, None, [])); continue  # oh!, not the word for thought
        if LEVEL != "a1" and low[i] == "ал" and i not in fmap: fmap[i] = "алу" if re.search(r"[.,!?]$", t) or i == len(toks) - 1 else "ал"
        if i not in fmap and (EDGE.sub("", t) in NAMES or EDGE.sub("", t).startswith("Астана")) and not (i == 0 and t == "Астана,"): fmap[i] = ""
        if i in fmap:
            lemma = fmap[i] or None
            tags = next((g for l, g in rs if l == lemma), [])
        else:
            cands = {}
            for l, g in rs: cands.setdefault(l, g)
            if LEVEL != "a1":  # a passive taught as a word of its own: жариялану
                for l, g in rs:
                    if "pass" in g or "coop" in g:
                        for suf in ("ну", "лу", "ылу", "ілу", "ыну", "іну", "су", "ысу", "ісу"):
                            if l[:-1] + suf in allgloss and low[i].startswith(l[:-1] + suf[:-1]): cands.setdefault(l[:-1] + suf, g)
            if low[i] in allgloss and low[i] not in cands: cands[low[i]] = ["equ"]
            pool = known if known is not None else allgloss
            hit = [l for l in cands if l in pool or l in extra] or [l for l in cands if l in allgloss]
            if low[i] in hit and EDGE.sub("", t)[:1].islower() or (low[i] in hit and len(hit) == 1): lemma = low[i]
            elif low[i] in hit: lemma = low[i]
            elif len(hit) == 1: lemma = hit[0]
            elif len(hit) > 1 and LEVEL != "a1":
                # from A2 on: the headword that keeps most of the form, a noun before a verb
                def keeps(l):
                    st = l[:-1] if l.endswith(("у", "ю")) and "v" in cands[l] else l
                    return (len(os.path.commonprefix([st, low[i]])), "v" not in cands[l])
                # a finite verb at the end of a clause; a particle before its look-alike verb
                verbs = [l for l in hit if set(cands[l]) & {"aor", "ifi", "imp", "opt", "past"} and set(cands[l]) & {"v", "vaux"}] if re.search(r"[.,!?…»]$", t) or i == len(toks) - 1 or low[i + 1:i + 2] and low[i + 1] in ("ма", "ме", "ба", "бе", "па", "пе") else []
                places = [l for l in hit if any(ll == l and {"loc", "n"} <= set(gg) for ll, gg in rs)]
                after_ = [l for l in hit if l.endswith(("у", "ю")) and low[i].endswith(("ннан", "ннен")) and low[i + 1:i + 2] and low[i + 1] in ("кейін", "соң", "бұрын")]
                lemma = next(x for x in hit if x in NUM) if low[i].endswith(("нші", "ншы")) and any(x in NUM for x in hit) or i and low[i - 1] in ("сағат",) and any(x in NUM for x in hit) else "қалу" if "қалу" in hit and words and "gna_perf" in words[-1][2] else "қалу" if {"қалу", "қалау"} <= set(hit) else "өту" if {"өту", "өтеу"} <= set(hit) else "олар" if "олар" in hit and low[i].startswith("олар") else "ол" if "ол" in hit else "да" if "да" in hit else max(after_ or (places if not (verbs and re.search(r"[.!]$", t)) else []) or [l for l in hit if re.search(r"[лдт][ае]р$", low[i]) and any(ll == l and {"pl", "n"} <= set(gg) for ll, gg in rs)] or verbs or hit, key=keeps); picked.append(f"{at} {t} → {lemma} (not {', '.join(x for x in hit if x != lemma)})")
            elif len(hit) > 1: lemma = hit[0]; errors.append(f"{at} \"{t}\" could be {hit}: name one with {{}}")
            elif EDGE.sub("", t)[:1].isupper() or EDGE.sub("", t).isdigit():
                lemma = None
                if LEVEL != "a1" and rs and not low[i].isdigit() and not any(x in gg for _, gg in rs for x in ("np", "top", "ant", "cog")) and not any(low[i].startswith(n) for n in ENGLISH): errors.append(f"{at} \"{t}\" isn't a taught word or a known name ({', '.join(cands)})")
                if not rs and not low[i].isdigit(): unnamed.setdefault(EDGE.sub("", t), at)
            else: lemma = None; errors.append(f"{at} \"{t}\" isn't a form of a taught word ({', '.join(cands) or 'the analyser does not know it'})")
            tags = cands.get(lemma, [])
            if lemma is None and rs: tags = rs[0][1]
        if lemma is None and i in fmap and rs: tags = rs[0][1]
        options_ = [g for l, g in rs if l == lemma] if lemma else [g for _, g in rs]
        nxt = low[i + 1] if i + 1 < len(low) else ""; prev = words[-1][2] if words else []
        def want(*need): return next((g for g in options_ if all(x in g for x in need)), None)
        if LEVEL != "a1" and low[i].endswith(("сын", "сін")) and (i == len(toks) - 1 or nxt == "деп"): tags = want("opt", "p3") or tags
        if "сіз" in low and low[i].endswith(("сіз", "сыз")) and low[i] != "сіз": tags = want("cop", "p2") or tags
        if nxt.startswith(("жатыр", "отыр", "тұр", "жүр")): tags = want("gna_perf") or tags
        if nxt in ("ма", "ме", "ба", "бе") or re.match(r"ал(а|м)", nxt): tags = want("gna_impf") or want("prc_impf") or tags
        if prev and "gna_perf" in prev and (aux := re.match(r"(жатыр|отыр|тұр|жүр)(мын|мін|сың|сің|сыз|сіз|мыз|міз)?$", low[i])):
            tags = {"мын": ["p1", "sg"], "мін": ["p1", "sg"], "мыз": ["p1", "pl"], "міз": ["p1", "pl"], None: []}.get(aux.group(2), ["p2", "sg"]) + ["progressive"]
        if "cop" in tags and "p1" in tags and "pl" in tags and i < len(toks) - 1: tags = want("px1pl") or tags  # көршіміз inside a sentence is our neighbour
        if LEVEL != "a1":
            if prev and toks[i - 1].lower() in ("келе", "бара", "апара", "әкеле") and low[i].startswith("жатыр"): tags = {"мын": ["p1", "sg"], "мыз": ["p1", "pl"], "сың": ["p2", "sg"], "сыз": ["p2", "sg"]}.get(low[i][5:], []) + ["progressive"]
            # мен, бен, пен between two things is and, not I
            if low[i] in ("бен", "пен") or low[i] == "мен" and i and nxt and toks[i - 1][0].isupper() and toks[i + 1][0].isupper() and not toks[i - 1].endswith(",") or low[i] == "мен" and i and nxt and nxt not in ("үшін", "туралы", "сияқты", "де", "да") and not re.search(r"[,.!?—]$", toks[i - 1]) and any({"nom"} <= set(gg) and set(gg) & {"n", "np", "ger"} for _, gg in readings(toks[i - 1])) and not any({"p1", "sg"} <= set(gg) for j, x in enumerate(toks) if j != i for _, gg in readings(x)): lemma, tags = "пен", ["cnjcoo"]
        if lemma in NUM and low[i].endswith(("нші", "ншы")): tags = ["num", "ord"]
        for case in ("acc", "gen", "dat", "loc", "abl", "ins"):
            if lemma and not set(tags) & {"acc", "gen", "dat", "loc", "abl", "ins", "v", "vaux", "cop"}: tags = next((g for g in options_ if case in g and "n" in g), tags)
        if LEVEL != "a1" and i == len(toks) - 1 and "acc" in tags and want("post"): tags = want("post")  # көк түсті, blue-coloured: nothing follows that could take an object
        if lemma is None and not set(tags) & {"cop"} and "сіз" in low and low[i].endswith(("сіз", "сыз")) and low[i] != "сіз": tags = ["cop", "p2", "frm", "sg"]
        if i in fmap and fmap[i] and not rs: unnamed.setdefault(low[i], at + " (forced " + fmap[i] + ")")
        words.append((t, lemma, tags))
    return words, used

# ---------- grammar ideas a form shows
def concepts_of(words, used):
    c = []
    add = lambda x: x not in c and c.append(x)
    low = [bare(w) for w, _, _ in words]
    for i, (w, l, g) in enumerate(words):
        g = set(g)
        if "progressive" in g: add("present-continuous"); continue
        if l == "ма": add("question")
        if l == "емес" or "neg" in g: add("negation")
        if l in ("бар", "жоқ") and not (l == "жоқ" and (w.endswith(",") or i == 0)): add("bar-zhoq")
        if l == "жатыр" or (l in ("жату",) and "aor" in g): add("present-continuous")
        if l == "алу" and i and allgloss.get(words[i - 1][1] or "", "").startswith("to ") and "prc_impf" in set(words[i - 1][2]) | {x for _, gg in readings(words[i - 1][0]) for x in gg}: add("ability")
        if "prc_vol" in g: add("want")
        if "cop" in g and "aor" in g and g & {"p1", "p2"} and l != "емес": add("copula")
        if "aor" in g and "cop" not in g and not (LEVEL == "b1" and "opt" in g): add("present-future")
        if "ifi" in g: add("past")
        if any(x.startswith("px") for x in g) and "ord" not in g: add("possessive")
        for t, n in (("loc", "locative"), ("dat", "dative"), ("abl", "ablative"), ("acc", "accusative"), ("gen", "genitive"), ("ins", "instrumental"), ("pl", "plural")):
            if t in g and not (l is None and low[i] == "алдар") and not (t == "acc" and low[i] == "ішекті") and not (t == "pl" and (l == "жату" or LEVEL != "a1" and not re.search(r"[лдт][ае]р", low[i]))) and not (LEVEL != "a1" and (low[i] == "неге" or t == "acc" and low[i] == "атты" and low[i + 1:i + 2] == ["адам"] or t == "loc" and (low[i] == "күнде" or "ger_past" in g))) and not (t == "pl" and g & {"aor", "ifi", "imp", "opt", "prs", "prn", "ord"}): add(n)
        if ("imp" in g and not (LEVEL != "a1" and low[i] in ("отыр", "тұр", "жатыр", "жүр") and not w.endswith("!"))) or ("opt" in g and "p1" not in g and not (LEVEL != "a1" and "p3" in g)): add(P("imperative"))
        if l in ("кім", "не", "қайда", "қайдан", "қашан", "қанша", "неше", "қандай", "қай", "неге", "қалай"): add("question")
        if l in ("үшін", "дейін", "кейін", "туралы", "соң", "сияқты"): add(P("postpositions"))
        if l in ("үст", "аст", "жан", "іш", "алд", "арт", "ара"): add(P("place-words"))
        if "num" in g or l in NUM: add(P("numbers"))
    if "керек" in low and any("ger" in g for _, _, g in words) or "bolmaidy" in used: add(P("must"))
    if LEVEL != "a1":
        x = []
        for i, (w, l, g) in enumerate(words):
            g = set(g); nxt = words[i + 1][1] if i + 1 < len(words) else None; G = {y for ll, gg in readings(w) for y in gg if ll == l or not any(x == l for x, _ in readings(w))} if l and "v" in g or "vaux" in g else g
            if "ger_past" in G and "loc" in G: x.append("kk-a2.when")
            elif l and "past" in G and nxt == "соң": x.append("kk-a2.after-doing")
            elif l and "past" in G and nxt in ("жөн", "дұрыс"): x.append("kk-a2.should")
            elif "ger_past" in G and "abl" in G: x.append("kk-a2.after-doing")
            elif l and "past" in G: x.append("kk-a2.has-done")
            if "gna_until" in G: x.append("kk-a2.until-doing")
            if G & {"gpr_impf", "pih"}: x.append("kk-a2.habit")
            if "comp" in G and not (l or "").endswith(("еу", "ау")) or l == "ең": x.append("kk-a2.compare")
            if "gna_cond" in G: x.append("kk-a2.if")
            if "fut_plan" in G: x.append("kk-a2.intend")
            if l == "осы" or l is None and w[:1].isupper(): continue
            if "sim" in g and l != "қандай" and low[i] != "қандай": x.append("kk-a2.like")
            if l in ("сендер", "сіздер"): x.append("kk-a2.plural-you")
            if low[i] in ("сусыз",) or not {"p2", "v"} <= G and (G & {"abe", "priv"} or l and low[i].endswith(("сыз", "сіз")) and l != "сіз" and not allgloss.get(l, "").startswith("to ") and not g & {"p2", "px2sg"}): x.append("kk-a2.with-without")
            if l in ("өйткені", "сондықтан", "себебі"): x.append("kk-a2.because")
            if "gna_after" in G: x.append("kk-a2.since")
            if l == "жөн" and i and "ger_past" in {y for _, gg in readings(words[i - 1][0]) for y in gg}: x.append("kk-a2.should")
            if l == "болу" and i and "gna_cond" in {y for _, gg in readings(words[i - 1][0]) for y in gg}: x.append("kk-a2.may")
            if l == "шығар" or "fut" in g and not (i + 1 < len(low) and low[i + 1].startswith("ед")): x.append("kk-a2.probably")
            prev_l = words[i - 1][1] if i else None; prev_g = {y for _, gg in readings(words[i - 1][0]) for y in gg} if i else set()
            if l == "еді":
                if "fut" in prev_g: x.append("kk-b1.would")
                elif prev_l == "керек": x.append("kk-b1.should-have")
                elif prev_g & {"past", "ger_past", "gna_perf", "gpr_past"}: x.append("kk-b1.had-done")
            if "evid" in G and l != "екен": x.append("kk-b1.they-say")
            if {"ger_perf", "abl"} <= G: x.append("kk-b1.because-of")
            if "ger_past" in G and "ins" in G and low[i].endswith(("німен", "нымен")): x.append("kk-b1.although")
            if l == "екен" and "gna_cond" in prev_g: x.append("kk-b1.if-only")
            if re.search(r"[мбп](айынша|ейінше)$", low[i]) or "neg" in G and re.search(r"[мбп][ае]й$", low[i]) and nxt not in ("алу", "жату", "тұру", "жүру", "отыру", "қалу"): x.append("kk-b1.without-doing")
            if l and allgloss.get(l, "").startswith("to ") and {"ger", "loc"} <= G and low[i].endswith(("уда", "уде")): x.append("kk-b1.in-progress")
            if G & {"ger_past", "ger_impf"} and "acc" in G and any(y.startswith("px") for y in G): x.append("kk-b1.inside-question")
            if "advice" in G: x.append("kk-a2.should")
            if "coop" in G and l not in ("жасау", "жетіспеу") and not re.search(r"[мбп][ае]с$", low[i]) or l in ("сендесу", "сіздесу", "жазысу", "түсінісу", "пікірлесу", "сұхбаттасу", "достасу", "жарысу", "айырылысу"): x.append("kk-b1.each-other")
            if G & {"gpr_past", "gpr_impf"} and i and nxt and nxt not in ("жөн", "дұрыс", "кез", "кейін", "соң") and not low[i].endswith(("да", "де", "та", "те")) and i + 1 < len(words) and "n" in {y for _, gg in readings(words[i + 1][0]) for y in gg} and not re.search(r"[.,!?]$", w): x.append("kk-b1.which-i")
            if l == "сонша": x.append("kk-b1.as-much")
            if l in ("ойлау", "есептеу") and prev_l == "деу": x.append("kk-b1.i-think")
            if l in ("біреу", "әлдекім", "ешкім", "ештеңе", "нәрсе"): x.append("kk-b1.someone")
            if "fut_plan" in G and low[i].endswith(("мақ", "мек", "бақ", "бек", "пақ", "пек")): x.append("kk-b1.about-to")
            if "pass" in G and l != "көтерілу": x.append("kk-a2.is-done")
            if "opt" in G and "p1" in G: x.append("kk-a2.lets")
            elif "opt" in G: x.append("kk-a2.may-it")
            if l == "үшін" and i and "ger" in {y for _, gg in readings(words[i - 1][0]) for y in gg}: x.append("kk-a2.in-order-to")
            if "gna_perf" in G and nxt in HELPERS: x.append("kk-a2.helpers")
            elif "gna_perf" in G and l != "деу" and nxt not in ("жату", "отыру", "тұру", "жүру", "істеу"): x.append("kk-a2.and-then")
            elif "gna_perf" in G and nxt == "жүру": x.append("kk-a2.these-days")
            if l == "деу" and "gna_perf" in G: x.append("kk-a2.said-that")
            if "caus" in G or low[i] in ("күттірдім", "жылатпа"): x.append("kk-a2.have-done")
            if "attr" in G and "loc" in G: x.append("kk-a2.place-adjective")
        x = [y for y in dict.fromkeys(x) if y in PATTERNS]; c[:0] = x
    if not c and not used: add("copula" if not any(set(g) & {"aor", "ifi", "imp"} for _, _, g in words) else P("verb-last"))
    first = ("accusative", "dative", "present-continuous", "want", "ability", "past", P("must"), P("place-words"))
    return sorted(c, key=lambda x: (not x.startswith(f"kk-{LEVEL}.") if LEVEL != "a1" else False, x not in first))[:4]
P = lambda n: f"kk-a1.{n}"  # a pattern keeps the id of the level that taught it (copied into later packs)
HELPERS = ("беру", "көру", "қою", "кету", "алу", "қалу", "жіберу", "болу", "келу", "шығу", "тастау")
PATTERNS = json.load(open(f"{HERE}/levels.json", encoding="utf8")).get(LEVEL, {}).get("patterns", {})

# ---------- the literal line
PP = dict(spread="spread", weave="woven", set="set", write="written", make="made", give="given", see="seen", take="taken", know="known", do="done", speak="spoken", eat="eaten", drink="drunk", sing="sung", forget="forgotten", forgive="forgiven", show="shown", choose="chosen", grow="grown", draw="drawn", steal="stolen", drive="driven", **{"break": "broken"})
PAST = dict(set="set", clap="clapped", weave="wove", shear="sheared", stick="stuck", spread="spread", sum="summed", shut="shut", strike="struck", blow="blew", bear="bore", drive="drove", hug="hugged", stop="stopped", chop="chopped", plan="planned", beg="begged", sew="sewed", forgive="forgave", steal="stole", freeze="froze", shine="shone", light="lit", learn="learned", grow="grew", keep="kept", become="became", hold="held", cut="cut", choose="chose", lose="lost", win="won", bring="brought", catch="caught", cost="cost", fall="fell", **{"break": "broke"}, hurt="hurt", hide="hid", build="built", show="showed", fight="fought", lead="led", let="let", sweep="swept", understand="understood", draw="drew", fly="flew", wake="woke", hang="hung", shake="shook", spend="spent", throw="threw", mean="meant", go="went", come="came", eat="ate", drink="drank", see="saw", buy="bought", read="read", write="wrote", speak="spoke", sleep="slept", give="gave", take="took", sit="sat", stand="stood", do="did", make="made", say="said", know="knew", get="got", swim="swam", sing="sang", leave="left", meet="met", find="found", hear="heard", run="ran", wear="wore", forget="forgot", be="was", teach="taught", feel="felt", send="sent", think="thought", pay="paid", sell="sold", tell="told", ride="rode", begin="began", put="put", live="lived", play="played", study="studied", lie="lay")
S3 = lambda v: "has" if v == "have" else "is" if v == "be" else v + "es" if re.search(r"(s|sh|ch|x|o)$", v) else v[:-1] + "ies" if re.search(r"[^aeiou]y$", v) else v + "s"
ING = dict(sum="summing", spread="spreading", swap="swapping", forget="forgetting", cut="cutting", chop="chopping", stop="stopping", plan="planning", hug="hugging", beg="begging", tie="tying", die="dying", win="winning", begin="beginning", sit="sitting", run="running", swim="swimming", put="putting", get="getting", lie="lying", be="being")
def ing(v): return ING.get(v) or (v[:-1] + "ing" if v.endswith("e") and not v.endswith("ee") else v + "ing")
def past(v): return PAST.get(v) or (v + "d" if v.endswith("e") else v[:-1] + "ied" if re.search(r"[^aeiou]y$", v) else v + "ed")
SUBJ = {("p1", "sg"): "I", ("p1", "pl"): "we", ("p2", "sg"): "you", ("p2", "pl"): "you"}
def short(g): return re.split(r"[,;(]", g)[0].strip()
ENGLISH = {k: v for k, v in (x.split(":") for x in "көсе:Kose,алдар:Aldar,улаанбаатар:Ulaanbaatar,марат:Marat,абай:Abai,ұлыбритания:Great Britain,петропавл:Petropavl,шымкент:Shymkent,алматы:Almaty,астана:Astana,лондон:London,тараз:Taraz,қызылорда:Qyzylorda,түркістан:Turkistan,семей:Semei,ақтөбе:Aqtobe,қарағанды:Qaragandy,павлодар:Pavlodar,өскемен:Oskemen,талдықорған:Taldyqorgan,катонқарағай:Katonqaragai,америка:America,англия:England,германия:Germany,алтай:the Altai,өлгий:Ulgii,әсел:Asel,асан:Asan,анна:Anna,сәкен:Saken,арал:Aral,дана:Dana,том:Tom".split(","))}
LIT = {"олар": "they", "ол": "he/she", "мен": "I", "сен": "you", "сіз": "you", "біз": "we"}
OBJ = {"олар": "them", "ол": "him/her", "мен": "me", "біз": "us"}
OWN = {"олар": "their", "ол": "his/her", "мен": "my", "сен": "your", "сіз": "your", "біз": "our"}
subj_ = lambda g: g & {"p1", "p2"}
GER_DAT = False  # whether -уға stands before the word: болады is then it is possible
PREV_LOC = False  # whether a place (-да) stands before the word
def literal(word, lemma, g, first=False, after="", plural=False):
    g0, g = g, set(g)
    if lemma == "ма": return "(question)"
    if "progressive" in g: return {"p1sg": "I-am", "p1pl": "we-are", "p2sg": "you-are", "p2pl": "you-are"}.get((next((p for p in ("p1", "p2") if p in g), "") + ("pl" if "pl" in g0 and "p1" in g else "sg")), "are" if plural else "is")
    chunk = next((x[6:] for x in g0 if x.startswith("chunk:")), None)
    if chunk in INFLECT:
        rest = bare(word)[len(allchunks[chunk]["text"].split()[-1]):]
        pre = next((p for r, p in ((r"^[нд][ыі]ң|^т[ыі]ң", "of "), (r"^[нд]?[дт]?[ае]н$", "from "), (r"^[дт][ае]", "in "), (r"^[ғгқк][ае]", "to ")) if re.match(r, rest)), "")
        return pre + allchunks[chunk]["en"].split(";")[0]
    if lemma == "жоқ" and LEVEL != "a1" and after == "past": return "not"
    if LEVEL != "a1" and lemma == "наурыз" and (word[0] == "Н"): return next((p for c, p in (("dat", "to "), ("gen", "of "), ("abl", "from "), ("loc", "at ")) if c in g), "") + "Nauryz"
    if lemma == "жоқ" and not word.endswith(",") and not first: return "there isn’t"
    if lemma == "сатып": return "buying"
    if LEVEL != "a1":
        if bare(word) == "солға": return "to the left"
        if lemma == "сол": return "that"
        if lemma == "мысал" and bare(word) == "мысалы": return "for example"
        if bare(word) == "түстен": return "from noon"
        if lemma == "шығар" and "cop" in g or bare(word) == "шығармын" and after == "past": return "probably" + (" I-am" if bare(word).endswith("мын") else "")
        if lemma == "жер" and g & {"loc", "dat", "abl"}: return next(p for c, p in (("loc", "at "), ("dat", "to "), ("abl", "from ")) if c in g) + next((o for t, o in (("px1sg", "my "), ("px2sg", "your "), ("px3sp", "its ")) if t in g), "") + "place"
        if bare(word) == "неге": return "why"
        if lemma == "бәрі": return next((p for c, p in (("dat", "to "), ("gen", "of "), ("abl", "from ")) if c in g), "") + ("all of us" if bare(word).startswith("бәріміз") else "all")
        if lemma == "біреу": return next((p for c, p in (("dat", "to "), ("gen", "of "), ("abl", "from ")) if c in g), "") + ("somebody" if LEVEL == "b1" else "one of them")
        if bare(word) == "бойы": return "throughout"
        if lemma == "болу" and GER_DAT and "aor" in g and not subj_(g): return "isn’t possible" if "neg" in g else "is possible"
        if lemma == "болу" and GER_DAT and bare(word) == "бола": return "is it possible"
    if not lemma:
        name = next((n for n in ENGLISH if bare(word).startswith(n)), None)
        if name:
            rest = bare(word)[len(name):]
            if re.match(r"(мын|мін|пын|пін|бын|бін)$", rest): return ENGLISH[name] + " I-am"
            if re.match(r"(сың|сің|сыз|сіз)$", rest): return ENGLISH[name] + " you-are"
            pre = next((p for r, p in ((r"^[нд][ыі]ң|^т[ыі]ң", "of "), (r"^[ндт][ае]н", "from "), (r"^[дт][ае]", "in "), (r"^[ғгқк][ае]", "to ")) if re.match(r, rest)), "")
            return pre + ENGLISH[name] + (" I-am" if re.search(r"м[ыі]н$", rest) else "")
    if lemma == "апа": return next((p for c, p in (("dat", "to "), ("gen", "of ")) if c in g), "") + ("my apa" if "px1sg" in g else "Apa")
    if "ord" in g: return {"бір": "first", "екі": "second", "үш": "third", "төрт": "fourth", "бес": "fifth", "тоғыз": "ninth", "жиырма": "twentieth"}.get(lemma, short(allgloss[lemma]) + "th")
    if lemma == "алу" and after == "impf": return (f"{SUBJ.get((next((p for p in ('p1', 'p2') if p in g), ''), 'pl' if 'pl' in g0 and 'p1' in g else 'sg'), '')} can{'’t' if 'neg' in g else ''}").strip()
    if not lemma:
        if "cop" in g and g & {"p1", "p2"}: return re.sub(r"(мын|мін|бын|бін|пын|пін|сың|сің|сыз|сіз|мыз|міз|быз|біз|пыз|піз)$", "", EDGE.sub("", word)) + (" I-am" if "p1" in g and "pl" not in g else " we-are" if "p1" in g else " you-are")
        case = next((p for c, p in (("loc", "in"), ("dat", "to"), ("abl", "from"), ("ins", "with"), ("gen", "of")) if c in g), None)
        rs = readings(word)
        if case and rs: return f"{case} {rs[0][0].capitalize()}"
        return EDGE.sub("", word)
    if lemma == "еді": return {"p1": "I was", "p2": "you were"}.get(next((p for p in ("p1", "p2") if p in g), ""), "was")
    if lemma in LIT: return LIT[lemma] if len(g & {"loc", "dat", "abl", "ins", "gen", "acc"}) == 0 else next(p for c, p in (("loc", "at "), ("dat", "to "), ("abl", "from "), ("ins", "with "), ("gen", ""), ("acc", "")) if c in g) + {"gen": OWN, "x": OBJ}["gen" if "gen" in g else "x"].get(lemma, LIT[lemma])
    b = short(allgloss.get(lemma, "")) or EDGE.sub("", word)
    per = next(((p, "pl" if "pl" in g0[g0.index(p):] else "sg") for p in ("p1", "p2") if p in g), None)
    subj = SUBJ.get(per)
    if LEVEL != "a1":
        if bare(word) in ("бен", "пен") or lemma == "пен": return "and"
        if bare(word) == "солға": return "to the left"
        if lemma == "жоқ" and after == "past": return "not"
        if lemma == "ал": return "while"
        if bare(word) in ("тұр", "жатыр", "отыр", "жүр") and not word.endswith("!"): return {"тұр": "stand", "жатыр": "lie", "отыр": "sit", "жүр": "go about"}[bare(word)] if plural else {"тұр": "stands", "жатыр": "lies", "отыр": "sits", "жүр": "goes about"}[bare(word)]
        if bare(word) == "тұр": return "get up"
        if ({"cop", "p2"} <= g or "post" in g) and bare(word).endswith(("сыз", "сіз")) and not word.endswith(("?", ".", "!")) and re.sub(r"(сыз|сіз)$", "", bare(word)) == lemma: return "without " + b
        if lemma == "тұру" and per is None and not g & {"ger"} and not (PREV_LOC and "aor" in g): b = "to stand"
        if bare(word).endswith(("дікі", "тікі", "нікі")): return {"кім": "whose"}.get(lemma, b + "’s")
    if b.startswith("to ") and ("v" in g or "vaux" in g):
        v, _, tail = b[3:].partition(" "); tail = " " + tail if tail else ""
        neg = "neg" in g
        if LEVEL != "a1":
            if {"ger_perf", "abl"} <= g: return f"because of {'not ' if neg else ''}{ing(v)}{tail}"
            if "ger_past" in g and "ins" in g and bare(word).endswith(("німен", "нымен")): return f"although {'not ' if neg else ''}{past(v)}{tail}"
            if neg and g & {"gna_perf", "prc_perf", "gna_impf", "prc_impf"} and after != "can": return f"not {ing(v)}{tail}"
            if g & {"gpr_past", "ger_past"} and not g & {"loc", "abl"} and not subj:
                own = next((o for t, o in (("px1sg", "my "), ("px2sg", "your "), ("px1pl", "our "), ("px2pl", "your "), ("px3sp", "its ")) if t in g), "")
                pre = next((p for c, p in (("dat", "to "), ("gen", "of ")) if c in g), "")
                if own or pre: return f"{pre}{own}having {'not ' if neg else ''}{PP.get(v) or past(v)}{tail}"
                if not word.endswith((".", "?", "!", ",")): return f"{'not ' if neg else ''}{PP.get(v) or past(v)}{tail}"
        if LEVEL != "a1" and lemma == "болу" and "opt" in g and "p1" not in g: return "may it be"
        if "pass" in g:
            done = PP.get(v) or past(v)
            if "aor" in g: return f"is {'not ' if neg else ''}{done}{tail}"
            if "ifi" in g: return f"was {'not ' if neg else ''}{done}{tail}"
            if g & {"past", "gpr_past", "ger_past"}: return f"{'not ' if neg else ''}{done}{tail}"
        if lemma == "болу" and "aor" in g: return f"{subj + ' ' if subj else ''}will {'not ' if neg else ''}be"
        if v == "be" and "aor" in g:
            am = {"I": "I am", "we": "we are", "you": "you are"}.get(subj, "are" if plural else "is")
            return f"{am}{' not' if neg else ''}{tail}"
        if "aor" in g: return f"{subj} {'don’t ' if neg else ''}{v}{tail}" if subj else (f"{'don’t' if plural else 'doesn’t'} {v}{tail}" if neg else (v if plural else S3(v)) + tail)
        if "fut" in g and LEVEL != "a1": return f"{subj + ' ' if subj else ''}will probably {'not ' if neg else ''}{v}{tail}"
        if "ifi" in g: x = f"didn’t {v}{tail}" if neg else ("were" if v == "be" and (subj in ("we", "you") or plural and LEVEL != "a1") else past(v)) + tail; return f"{subj} {x}" if subj else x
        if "imp" in g: return ("don’t " if neg else "") + v + tail
        if "opt" in g and "p1" in g: return f"let {'us' if subj == 'we' else 'me'} {'not ' if neg else ''}{v}{tail}"
        if "prc_vol" in g: return f"{'my' if 'p1' in g or 'px1sg' in g else 'your' if 'p2' in g or 'px2sg' in g else 'his/her'} wish to {v}{tail}"
        if "gna_cond" in g or "prc_cond" in g: return f"if {subj} {v}{tail}" if subj else f"if {S3(v)}{tail}"
        if g & {"prc_impf", "gna_impf"}: return f"{v if after == 'can' else S3(v)}{tail}"
        if g & {"gna_perf", "prc_perf"}: return f"{ing(v)}{tail}"
        if g & {"gna_after"}: return f"since {ing(v)}{tail}"
        if "gna_until" in g: return f"until {ing(v)}{tail}"
        if "fut_plan" in g: return f"{subj or 'he/she'} intend{'' if subj else 's'} to {v}{tail}"
        if "ger_past" in g and "loc" in g: return f"when {ing(v)}{tail}"
        if "ger_past" in g and "abl" in g: return f"from having {past(v)}{tail}"
        if "opt" in g: return f"let {'him/her' if LEVEL == 'a1' else 'it'} {'not ' if neg else ''}{v}{tail}"
        if "past" in g: x = f"{'haven’t' if subj in ('I', 'you', 'we') else 'hasn’t'} {(PP.get(v) or past(v)) if LEVEL != 'a1' else v}{tail}" if neg else f"{past(v)}{tail}"; return f"{subj} {x}" if subj else x
        if g & {"pih", "gpr_impf"}: return f"{'not ' if neg else ''}{ing(v)}{tail}" if not subj and not word.endswith((".", "?", "!", ",")) else f"{subj + ' ' if subj else ''}used {'not ' if neg else ''}to {v}{tail}"
        if "gpr_past" in g or "ger_past" in g: b = f"{past(v)}{tail}"
        if "ger" in g: b = f"to {v}{tail}"
    if "comp" in g: b = ("rather " + b) if re.search(r"[лдт][ае]у$", bare(word)) else dict(good="better", bad="worse", many="more", little="less").get(b) or (b + "er" if b in ("cheap", "warm", "small", "fast", "slow", "cold", "long", "short", "new", "old", "strong", "quiet", "near", "clean", "high", "low", "light") else dict(big="bigger", hot="hotter", easy="easier", heavy="heavier", tasty="tastier", late="later", early="earlier").get(b) or "more " + b)
    if "sim" in g and lemma != bare(word): return "like " + b
    own = next((o for t, o in (("px1sg", "my"), ("px2sg", "your"), ("px1pl", "our"), ("px2pl", "your"), ("px3sp", "its")) if t in g), None)
    if "pl" in g and not g & {"cop", "prn"} and not b.endswith("s") and not b.startswith("the ") and not b.endswith(" people"): b = b[:-3] + "men" if b.endswith(" man") else b[:-5] + "children" if b.endswith("child") else b if b.startswith("information") else {"child": "children", "person": "people", "man": "men", "woman": "women", "leaf": "leaves", "wolf": "wolves", "fisherman": "fishermen", "young man": "young men", "tooth": "teeth", "foot": "feet"}.get(b, b[:-1] + "ies" if re.search(r"[^aeiou]y$", b) else b + "es" if re.search(r"(sh|ch|x)$", b) else b + "s")
    if own: b = f"{own} {b}"
    for t, pre in (("loc", "at "), ("dat", "to "), ("abl", "from "), ("ins", "with "), ("gen", "of "), ("acc", "")):
        if t in g: b = b if t == "dat" and b.startswith("to ") else pre + b; break
    if "cop" in g and subj and lemma != "емес": b = f"{b} {subj}-am" if subj == "I" else f"{b} {subj}-are"
    if lemma == "емес": b = "not" + (f" {subj}-am" if subj == "I" else f" {subj}-are" if subj else "")
    return b

# ---------- wrong versions (real learner mistakes; kept only when the analyser refuses the form)
FLIP = str.maketrans("аыеіғгқк", "еіаыгғкқ")
SLIP = {"ә": "а", "қ": "к", "ғ": "г", "ң": "н", "ө": "о", "ұ": "у", "ү": "у", "і": "и"}
CONS = {"д": "т", "т": "д", "л": "д", "н": "д", "м": "п", "б": "м", "п": "м", "ғ": "қ", "қ": "ғ", "г": "к", "к": "г"}
def doubled(word): low = bare(word); return low[:-1] + low[-1] * 2
def spoilt(word, lemma):
    """Misspelt versions of one word: an ending with the wrong vowels, or the wrong first consonant, then a letter that looks alike."""
    low = bare(word); out = []
    stem = lemma
    if lemma and lemma.endswith(("у", "ю")) and not low.startswith(lemma): stem = lemma[:-1]
    k = 0
    while lemma and k < min(len(stem), len(low)) and (stem[k] == low[k] or stem[k] + low[k] in ("кг", "қғ", "пб")): k += 1
    end = low[k:]
    if lemma and len(end) >= 2 and k >= 2:
        v = low[:k] + end.translate(FLIP)
        if v != low: out.append(v)
        if end[0] in CONS: out.append(low[:k] + CONS[end[0]] + end[1:])
    elif lemma == "ма": out += {"ма": ["ба", "ме"], "ме": ["ма", "бе"], "ба": ["ма", "бе"], "бе": ["ба", "ме"], "па": ["пе", "ба"], "пе": ["па", "бе"]}[low]
    for a, b in SLIP.items():
        if a in low: out.append(low.replace(a, b, 1))
    if not out or lemma is None: out += [low.replace(a, b, 1) for a, b in (("е", "э"), ("ы", "и"), ("а", "ә"), ("о", "ө"), ("у", "ұ")) if a in low]
    ok = lemma == "ма"
    return [x for x in out if x != low and (ok or (not an_(x) and x not in allgloss))]
def put(words, i, new):
    t = words[i][0]; m = EDGE.sub("", t)
    new = new[0].upper() + new[1:] if m[:1].isupper() else new
    return [w if j != i else t.replace(m, new) for j, (w, _, _) in enumerate(words)]
def person_swap(words):
    """A finite form that doesn't fit its subject, from the forms written in the course."""
    subj = {"мен": ("p1", "sg", None), "сен": ("p2", "sg", None), "сіз": ("p2", "sg", "frm"), "біз": ("p1", "pl", None), "ол": ("p3", "sg", None)}
    first = [bare(w) for w, _, _ in words]
    who = next((x for x in first if x in subj), None)
    return who
def fin(g): return bool(set(g) & {"aor", "ifi"}) and bool(set(g) & {"p1", "p2", "p3"})
def persnum(g):
    g = list(g); p = next((x for x in reversed(g) if x in ("p1", "p2", "p3")), None)
    return (p, "pl" if p and "pl" in g[g.index(p):] and p != "p3" else "sg", "frm" in g)

# ---------- building
known, known_chunks, letters = set(prior.get("words", {})), set(prior.get("chunks", {})), []
items, lessons, stories, tasks, script = [], [], [], [], []
forms = {}   # form as written → (lemma, tags), in the order met
for lower in {"a2": ["a1"], "b1": ["a1", "a2"]}.get(LEVEL, []):
    for it in json.load(open(f"{ROOT}/packs/kk-{lower}.json", encoding="utf8"))["items"]:
        for w in it["words"]:
            if len(w) > 1: forms.setdefault(bare(w[0]), (w[1], next((g for l, g in readings(w[0]) if l == w[1]), [])))
seen_text = {}
uses = {}
def h(x): return int(hashlib.sha1(x.encode()).hexdigest(), 16)
def check_letters(text, at):
    if LEVEL != "a1": return
    bad = sorted({c for c in re.sub(r"\{[^}]*\}", "", text).lower() if re.match(r"[а-яёәғқңөұүһі]", c)} - set(letters))
    if bad: errors.append(f"{at} letters not taught yet: {' '.join(bad)} in \"{text[:50]}\"")
def check_script(text, at):
    if re.search(r"[a-zA-Z]", re.sub(r"\{[^}]*\}", "", text)): errors.append(f"{at} Latin letters in a Kazakh field: {text[:50]}")
PRON = dict(мен="мені менің маған", сен="сені сенің саған", сіз="сізді сіздің сізге", біз="бізді біздің бізге", ол="оны оның оған")
END = dict(gen="ның нің дың дің тың тің", acc="ны ні ды ді ты ті н", dat="ға ге қа ке а е на не", nom="")
def cases(word, lemma, g):
    """{case: form} of a noun, adjective or number as written, each form one the analyser knows."""
    low = bare(word); g = set(g); own = {x for x in g if x.startswith("px")}
    if lemma in PRON: f = PRON[lemma].split(); return {"acc": f[0], "gen": f[1], "dat": f[2], "nom": lemma}
    now = next((c for c in ("loc", "dat", "abl", "ins", "gen", "acc") if c in g), "nom")
    out = {}
    for cut in range(0, 5):
        stem = low[:len(low) - cut]
        if len(stem) < 2 or (now == "nom" and cut): break
        if now != "nom" and not cut: continue
        if not any(l == lemma and set(t) & {"n", "adj", "num"} and own == {x for x in t if x.startswith("px")} and not set(t) & {"loc", "dat", "abl", "ins", "gen", "acc", "cop"} for l, t in readings(stem)): continue
        out["nom"] = stem
        for c in ("acc", "gen", "dat"):
            for e in END[c].split():
                if any(l == lemma and c in t and "cop" not in t and own == {x for x in t if x.startswith("px")} for l, t in readings(stem + e)): out.setdefault(c, stem + e)
        break
    return {c: f for c, f in out.items() if f != low}
TIME = {"бүгін", "ертең", "кеше", "қазір", "кеш", "түн", "күн", "таңертең", "ерте"}
def gap_for(words, s, fresh_first, sid):
    """Where the gap goes and its choices: the word the sentence is for, with forms that can't stand there."""
    if "g" in s:
        w, _, o = s["g"].partition(":"); opts = [x.strip() for x in o.split(";")]
        i = next((i for i, (t, _, _) in enumerate(words) if bare(t) == bare(w)), None)
        if i is None: errors.append(f"{s['at']} gap word {w} isn't in the sentence"); return 0, opts
        return i, opts[:3]
    cand = [i for i, (_, l, _) in enumerate(words) if l]
    if not cand:
        i = next((i for i, w in enumerate(words) if any(x.startswith("chunk:") for x in w[2])), 0); t = words[i][0]
        return i, (spoilt(t, None) or [bare(t) + bare(t)[-1]])[:2]
    fresh = [i for i in cand if words[i][1] in fresh_first]
    i = min(fresh or cand, key=lambda j: (uses.get(("gap", words[j][1]), 0), -j)); opts = []
    t, l, g = words[i]; low = [bare(w) for w, _, _ in words]
    clause = max([j + 1 for j, (w, _, _) in enumerate(words[:i]) if w.endswith((",", ".", "?", "!", ":"))] or [0])
    subject = next((x for x in low[clause:i] if x in ("мен", "сен", "сіз", "біз", "ол", "олар")), None)
    if l == "ма": opts = [x for x in ("ма", "ме", "ба", "бе", "па", "пе") if x != bare(t) and x in forms]
    elif fin(g):
        if subject: opts = [f for f, (ll, gg) in forms.items() if f not in low and ll == l and fin(gg) and persnum(gg) != persnum(g) and not (subject in ("ол", "олар") and persnum(gg)[0] == "p3") and not (subject == "сіз" and persnum(gg)[2])]
        opts = opts[:2] + [x for x in spoilt(t, l) if x not in opts]
    else:
        f = cases(t, l, g); G = set(g); last = i == len(words) - 1
        now = next((c for c in ("loc", "dat", "abl", "ins", "gen", "acc") if c in G), "nom")
        verb = next((gg for _, ll, gg in words[i + 1:i + 2] if ll and (fin(gg) or set(gg) & {"imp", "opt", "gna_perf", "gna_impf", "prc_impf", "prc_vol"})), None)
        owned = not last and any(x.startswith("px") for x in words[i + 1][2])
        # the object without its ending stands right before its verb, and somebody else is the one who does it
        is_object = now == "nom" and verb and (subject or set(verb) & {"p1", "p2", "imp", "opt", "gna_perf", "gna_impf", "prc_impf", "prc_vol"} or any(not set(gg) & {"loc", "dat", "abl", "ins", "gen", "acc", "adv"} and "n" in gg for _, ll, gg in words[:i]))
        order = {"nom": ["gen", "dat"] if is_object and l not in TIME else ["acc"] if last or owned else ["acc", "gen"], "acc": ["dat", "gen"], "gen": ["acc", "dat"], "dat": ["gen"], "ins": ["gen", "dat"]}.get(now, ["acc", "gen"])
        opts = [f[c] for c in order if c in f and f[c] not in low]
        if len(opts) < 2: opts += [x for x in spoilt(t, l) if x not in opts]
    uses[("gap", l)] = uses.get(("gap", l), 0) + 1
    return i, opts[:3]
for u in units:
    seq = 0
    for L in u["lessons"]:
        fresh = set(L["words"]); letters += [x for x in L["letters"] if x not in letters]
        known |= fresh; known_chunks |= set(L["phrases"])
        for w in L["words"]: check_letters(w, L["at"]); check_script(w, L["at"])
        for p in L["phrases"]: check_letters(chunks[p]["text"], L["at"]); check_script(chunks[p]["text"], L["at"])
        check_letters(L["title"], L["at"])
        ids, lforms = [], {}
        for s in L["sents"]:
            seq += 1; sid = f"{u['id']}-{seq}"
            check_letters(s["kk"], s["at"]); check_script(s["kk"], s["at"])
            words, used = parse(s["kk"], s["at"], known, usable=known_chunks)
            text = " ".join(w for w, _, _ in words)
            if text.lower() in seen_text: errors.append(f"{s['at']} the same sentence as {seen_text[text.lower()]}"); 
            seen_text[text.lower()] = s["at"]
            for w, l, g in words:
                if l:
                    if l not in known: errors.append(f"{s['at']} \"{l}\" isn't taught yet")
                    uses[l] = uses.get(l, 0) + 1
                    forms.setdefault(bare(w), (l, g))
                    if l in fresh and bare(w) not in lforms.setdefault(l, []): lforms[l].append(bare(w))
            for c in used: uses["c:" + c] = uses.get("c:" + c, 0) + 1
            punct = re.search(r"[.?!…]$", words[-1][0]); punct = punct.group(0) if punct else ""
            ws = [[w if j < len(words) - 1 else w[:len(w) - len(punct)], l] for j, (w, l, _) in enumerate(words)]
            ws = [[w.replace(" —", " —") if False else w, *([l] if l else [])] for w, l in ws]
            s["_"] = (sid, words, used, ws, punct, fresh); ids.append(sid)
        for s in L["sents"]:
            sid, words, used, ws, punct, fr = s["_"]
            gi, opts = gap_for(words, s, fr, sid)
            right = ws[gi][0]
            tail = re.search(r"[^\w]*$", right).group(0)
            cap = lambda x: x[0].upper() + x[1:] if right[:1].isupper() else x
            options = [right] + [cap(o) + tail for o in dict.fromkeys(opts) if bare(o) != bare(right)][:3]
            if len(options) < 2: options.append(cap(doubled(right)) + tail)
            if len(options) < 2: errors.append(f"{s['at']} no second choice for the gap"); options.append(right + "н")
            if "w" in s:
                wrong = [x.strip().replace(" —", "—") for x in s["w"].split(";")]
                if "—" in " ".join(w[0] for w in ws):  # the dash stands in the wrong versions too, or it would give the answer away
                    at_ = [j for j, w in enumerate(ws) if w[0].endswith("—")]
                    wrong = [" ".join(p + "—" if j in at_ and "—" not in p else p for j, p in enumerate(x.split())) if "—" not in x and len(x.split()) == len(ws) else x for x in wrong]
                last = bare(words[-1][0])
                wrong = [re.sub(r" (мен|сен|сіз|біз|мін)([.?!]?)$", r"\2", x) if last not in ("мен", "сен", "сіз", "біз") and not (x.count(" ") == 1) else x for x in wrong]
                right_ = " ".join(w[0] for w in ws) + punct
                if any(x.lower() == right_.lower() for x in wrong): errors.append(f"{s['at']} a wrong version is the sentence itself")
            else:
                wrong = []
                order = sorted([j for j in range(len(words)) if words[j][1] or any(x.startswith("chunk:") for x in words[j][2])] or [0], key=lambda j: (bool(re.search("[эә]", (spoilt(*words[j][:2]) or ["э"])[0])), words[j][1] not in fr, -len(bare(words[j][0]))))
                who = person_swap(words)
                fi = next((j for j, (w, l, g) in enumerate(words) if l and fin(g)), None)
                if who and fi is not None:
                    alt = [f for f, (ll, gg) in forms.items() if ll == words[fi][1] and fin(gg) and persnum(gg) != persnum(words[fi][2]) and bare(words[fi][0]) != f and (who != "ол" or persnum(gg)[0] != "p3")]
                    if alt: wrong.append(" ".join(put(words, fi, alt[0])))
                for j in order:
                    if len(wrong) >= 2: break
                    for x in spoilt(words[j][0], words[j][1])[:1]: wrong.append(" ".join(put(words, j, x)))
                wrong = list(dict.fromkeys(wrong))[:2]
                if not wrong: wrong = [" ".join(put(words, j, spoilt(words[j][0], words[j][1])[0])) for j in range(len(words)) if spoilt(words[j][0], words[j][1])][:1]
                if not wrong: errors.append(f"{s['at']} no wrong version found: write one (w=…)"); wrong = ["—"]
            lit = [[x.strip()] for x in s["l"].split("/")] if "l" in s else []
            if not lit:
                k = 0
                while k < len(words):
                    # a phrase is one chunk of the literal line
                    cid = next((c for c in used if re.findall(r"[\w-]+", allchunks[c]["text"].lower()) == [bare(w) for w, _, _ in words[k:k + len(re.findall(r'[\w-]+', allchunks[c]['text']))]]), None)
                    if cid: lit.append([allchunks[cid]["en"].split(";")[0].split(" (")[0]]); k += len(re.findall(r"[\w-]+", allchunks[cid]["text"]))
                    elif next((x[6:] for x in words[k][2] if x.startswith("chunk:")), None) in INFLECT:
                        n_ = len(re.findall(r"[\w-]+", allchunks[words[k][2][0][6:]]["text"])); lit.append([literal(*words[k + n_ - 1])]); k += n_
                    else:
                        nl = words[k + 1][1] if k + 1 < len(words) else None; pg = words[k - 1][2] if k else []
                        GER_DAT = k > 0 and {"ger", "dat"} <= set(words[k - 1][2]); PREV_LOC = any("loc" in gg for _, _, gg in words[:k])
                        lit.append([literal(*words[k], first=k == 0, after="past" if k and set(words[k - 1][2]) & {"past", "gpr_past", "ger_past"} else "can" if nl == "алу" else "impf" if set(pg) & {"gna_impf", "prc_impf"} else "", plural=any(ll == "олар" and {"nom"} <= set(gg) or {"pl", "nom", "n"} <= set(gg) and not set(gg) & {"cop"} for _, ll, gg in words[:k]))]); k += 1
            items.append(dict(id=sid, topic=L["theme"], concepts=concepts_of(words, used), **({"chunks": used} if used else {}), text=" ".join(w[0] for w in ws) + punct, means=s["en"], words=ws, punct=punct, literal=lit, english=None, moved=[], wrong=wrong, gap=dict(index=gi, options=options)))
        if LEVEL != "a1":
            # each new thing first meets the learner in a sentence where nothing else is new, as far as the sentences allow
            by = {it["id"]: {w[1] for w in it["words"] if len(w) > 1 and w[1] in fresh} | {"c:" + c for c in it.get("chunks", []) if c in L["phrases"]} for it in items if it["id"] in ids}
            rest, ordered, met = list(ids), [], set()
            while rest:
                x = min(rest, key=lambda y: (max(len(by[y] - met), 1), rest.index(y))); rest.remove(x); ordered.append(x); met |= by[x]
            ids = ordered
        lessons.append(dict(id=L["id"], title=L["title"], unit=u["id"], theme=L["theme"], words=[dict(lemma=w, forms=lforms.get(w, [w]), means=notes_of[w] or glossary[w]) for w in L["words"]], phrases=L["phrases"], concept=L["concept"], items=ids))
        if L["letters"]: script.append(dict(lesson=f"kk-{LEVEL}/{L['id']}", letters=L["letters"]))
    for st in u["stories"]:
        out = []
        for l in st["lines"]:
            check_letters(l["kk"], l["at"]) if False else None
            check_script(l["kk"], l["at"])
            words, used = parse(l["kk"], l["at"], None, st["glossed"], usable=None)
            out.append(dict(who=l["who"], text=" ".join(w for w, _, _ in words).replace("—", " —"), means=l["en"], words=[[w, *([x] if x else [])] for w, x, _ in words], **({"chunks": used} if used else {})))
        qs = []
        for q, o in st["questions"]:
            k = h(st["id"] + q) % len(o); r = o[1:]; r.insert(k, o[0]); qs.append(dict(q=q, options=r, answer=k))
        stories.append(dict(id=st["id"], title=st["title"], lines=out, glossed=st["glossed"], questions=qs))
    for t in u["tasks"]:
        words, used = parse(t["model"], t["at"])
        low = " ".join(bare(w) for w, _, _ in words)
        for p in t["parts"]:
            if not any(bare(a) in low or all(x in low for x in a.lower().split("…")) for w_ in p["accept"] for a in w_.split("/")): errors.append(f"{t['at']} the model answer lacks: {p['says']}")
        tasks.append(dict(id=t["id"], kind="speaking", prompt=t["prompt"], parts=t["parts"], model=dict(text=" ".join(w for w, _, _ in words).replace("—", " —"), words=[[w, *([x] if x else [])] for w, x, _ in words], **({"chunks": used} if used else {}))))

meta = json.load(open(f"{HERE}/levels.json", encoding="utf8"))[LEVEL]
borrowed = {c for x in [*items, *(l for s_ in stories for l in s_["lines"]), *(t["model"] for t in tasks)] for c in x.get("chunks", [])} - set(chunks)
chunks = {**chunks, **{c: prior["chunks"][c] for c in sorted(borrowed)}}  # a phrase of an earlier level, used again here
pack = dict(format="lexicommons-pack", version=2, id=f"kk-{LEVEL}", name=meta["name"], about=meta["about"], language="kk", topics=meta["topics"], words=glossary, chunks=chunks, patterns=meta["patterns"], items=items, lessons=lessons, units=[dict(id=u["id"], title=u["title"]) for u in units], stories=stories, tasks=tasks)
pack = {k: pack[k] for k in ("format", "version", "id", "name", "about", "language")} | {"from": "en"} | {k: v for k, v in pack.items() if k not in ("format", "version", "id", "name", "about", "language")}
json.dump(pack, open(f"{ROOT}/packs/kk-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump({u["id"]: dict(story=u["stories"][0]["id"], tasks=[t["id"] for t in u["tasks"]]) for u in units}, open(f"{HERE}/stops-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
L = {x["letter"]: x for x in json.load(open(f"{HERE}/letters.json", encoding="utf8"))}
if script: json.dump(dict(about="Which letters each lesson teaches, before its words: no pack field holds them yet (progress.md, Format gaps). latin: the 2021 alphabet.", lessons=[dict(lesson=x["lesson"], letters=[L[c] for c in x["letters"]]) for x in script]), open(f"{ROOT}/extras/script-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Bayan-Ulgii forms: shown as a note and accepted as an answer, never taught (strategy, Content). source: where the form is documented, or \"to check\" with the ABH team.", variants=ulgii), open(f"{ROOT}/extras/ulgii-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Word types, and typical mistakes with a short reason (strategy, Feedback that explains): no pack field yet.", types={w: wtype[w] for w in glossary if wtype[w]}, mistakes=mistakes), open(f"{ROOT}/extras/details-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Sentences that Kazakh writes with a dash between two nouns (Астана — қала). A pack's word can't hold a space, so the pack writes the dash right after the word before it (Астана— қала.); these are the sentences as Kazakh writes them (progress.md, Format gaps).", sentences=dashes), open(f"{ROOT}/extras/dashes-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
an_.save()
if len(sys.argv) > 2: print("in fewer than 3:", " ".join(f"{w}:{uses.get(w, 0)}" for w in [*glossary, *("c:" + c for c in chunks)] if uses.get(w, 0) < 3))
for L in (x for u in units for x in u["lessons"]):
    n = len(L["words"]) + len(L["phrases"]) + bool(L["concept"])
    if LEVEL != "a1" and not 8 <= n <= 12: errors.append(f"{L['at']} {n} new things in the lesson; 8 to 12 fit")
few = [w for w in [*glossary, *("c:" + c for c in chunks if c not in borrowed)] if uses.get(w, 0) < 2]
if picked: print("headwords picked:\n  " + "\n  ".join(picked))
print(f"{len(units)} units, {len(lessons)} lessons, {len(glossary)} words, {len(chunks)} phrases, {sum(1 for x in lessons if x['concept'])} ideas, {len(items)} sentences, {len(stories)} stories, {len(tasks)} tasks")
print("in fewer than 2 sentences:", " ".join(few) or "none")
print("forms the analyser doesn't know (checked by hand):", "; ".join(f"{w} [{a}]" for w, a in unnamed.items()) or "none")
for e in errors: print("ERROR", e)
sys.exit(1 if errors else 0)

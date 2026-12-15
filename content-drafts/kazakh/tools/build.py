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
errors, notes = [], []
EDGE = re.compile(r"^[^\w]+|[^\w]+$")
bare = lambda t: EDGE.sub("", t).lower()
BACK, FRONT = "аоұыяё", "әеөүіэ"
def an(tok):
    b = EDGE.sub("", tok); low = b.lower()
    r = an_(low)
    if not r and b[:1].isupper(): r = an_(b)
    return r
def infinitive(st):
    last = st[-1]
    if last in "ыі": return st[:-1] + "у"
    if last == "й": return st[:-1] + "ю"
    if last == "и": return st + "ю"
    if last in "қкп": return st[:-1] + {"қ": "ғ", "к": "г", "п": "б"}[last] + "у"  # шық- шығу, тап- табу
    return st + "у"
VERB = re.compile(r"<(v|vaux|vbser)>")
def readings(tok):
    """[(headword, tags)] for a word as written."""
    out = []
    for a in an(tok):
        first, *rest = a.split("+")
        lemma = first.split("<")[0]; tags = re.findall(r"<([^>]+)>", a)
        if lemma == "е" and "cop" in tags: lemma = "емес" if "neg" in tags else lemma
        elif VERB.search(first): lemma = infinitive(lemma)
        out.append((lemma.lower(), tags))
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
        try:
            if kind == "#":
                unit = dict(id=f[0].split(" ")[1], title=f[1], lessons=[], stories=[], tasks=[]); units.append(unit)
            elif kind == "==":
                lesson = dict(id=f[0], title=f[1], theme=f[2], letters=[] if f[3] == "-" else f[3].split(), words=[], phrases=[], concept=None, sents=[], at=at); unit["lessons"].append(lesson); story = task = None
            elif kind == "w":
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
            elif kind == "a": task["parts"].append(dict(says=f[0], accept=[o.strip() for o in f[1].split(";")]))
            elif kind == "m": task["model"] = f[0]
            elif kind == "u": ulgii.append(dict(unit=unit["id"], standard=f[0], ulgii=f[1], note=f[2], source=f[3]))
            elif kind == "f": mistakes.append(dict(unit=unit["id"], wrong=f[0], right=f[1], reason=f[2]))
            else: errors.append(f"{at} unknown line: {line[:40]}")
        except IndexError: errors.append(f"{at} too few parts: {line[:60]}")
allgloss = {**prior.get("words", {}), **glossary}; allchunks = {**prior.get("chunks", {}), **chunks}

# ---------- a sentence's words, headwords and phrases
CHUNK = sorted(((re.findall(r"[\w-]+", c["text"].lower()), i) for i, c in allchunks.items()), key=lambda x: -len(x[0]))
unnamed = {}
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
    if "—" in clean: dashes.append(" ".join(clean))
    toks = merged
    low = [bare(t) for t in toks]
    part = {}; used = []
    # whole phrases first, then a phrase whose last word carries an ending (аяқ киім-ді, ашық хат-ты)
    for seq, cid, whole in [(*c, True) for c in CHUNK] + [(*c, False) for c in CHUNK if len(c[0]) > 1 and c[1] in ("ayaq-kiim", "ashyq-hat", "qazaq-tili", "aua-raiy")]:
        if usable is not None and cid not in usable: continue
        for i in range(len(low) - len(seq) + 1):
            if (low[i:i + len(seq)] == seq if whole else low[i:i + len(seq) - 1] == seq[:-1] and low[i + len(seq) - 1].startswith(seq[-1])) and not any(j in part or j in fmap for j in range(i, i + len(seq))):
                for j in range(i, i + len(seq)): part[j] = cid
                if cid not in used: used.append(cid)
    words = []
    for i, t in enumerate(toks):
        if i in part: words.append((t, None, [])); continue
        rs = readings(t); tags = []
        if i not in fmap and (EDGE.sub("", t) in NAMES or EDGE.sub("", t).startswith("Астана")) and not (i == 0 and t == "Астана,"): fmap[i] = ""
        if i in fmap:
            lemma = fmap[i] or None
            tags = next((g for l, g in rs if l == lemma), [])
        else:
            cands = {}
            for l, g in rs: cands.setdefault(l, g)
            if low[i] in allgloss and low[i] not in cands: cands[low[i]] = ["equ"]
            pool = known if known is not None else allgloss
            hit = [l for l in cands if l in pool or l in extra] or [l for l in cands if l in allgloss]
            if low[i] in hit and EDGE.sub("", t)[:1].islower() or (low[i] in hit and len(hit) == 1): lemma = low[i]
            elif low[i] in hit: lemma = low[i]
            elif len(hit) == 1: lemma = hit[0]
            elif len(hit) > 1: lemma = hit[0]; errors.append(f"{at} \"{t}\" could be {hit}: name one with {{}}")
            elif EDGE.sub("", t)[:1].isupper() or EDGE.sub("", t).isdigit():
                lemma = None
                if not rs and not low[i].isdigit(): unnamed.setdefault(EDGE.sub("", t), at)
            else: lemma = None; errors.append(f"{at} \"{t}\" isn't a form of a taught word ({', '.join(cands) or 'the analyser does not know it'})")
            tags = cands.get(lemma, [])
            if lemma is None and rs: tags = rs[0][1]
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
        if l == "ма": add("question")
        if l == "емес" or "neg" in g: add("negation")
        if l in ("бар", "жоқ"): add("bar-zhoq")
        if l == "жатыр" or (l in ("жату",) and "aor" in g): add("present-continuous")
        if l == "алу" and i and "prc_impf" in set(words[i - 1][2]) | {x for _, gg in readings(words[i - 1][0]) for x in gg}: add("ability")
        if "prc_vol" in g: add("want")
        if "cop" in g and "aor" in g and g & {"p1", "p2"} and l != "емес": add("copula")
        if "aor" in g and "cop" not in g: add("present-future")
        if "ifi" in g: add("past")
        if any(x.startswith("px") for x in g): add("possessive")
        for t, n in (("loc", "locative"), ("dat", "dative"), ("abl", "ablative"), ("acc", "accusative"), ("gen", "genitive"), ("ins", "instrumental"), ("pl", "plural")):
            if t in g and not (t == "pl" and g & {"aor", "ifi", "imp", "opt", "prs", "prn"}): add(n)
        if "imp" in g or ("opt" in g and "p1" not in g): add(f"kk-a1.imperative")
        if l in ("кім", "не", "қайда", "қайдан", "қашан", "қанша", "неше", "қандай", "қай", "неге", "қалай"): add("question")
        if l in ("үшін", "дейін", "кейін", "бірге", "туралы", "соң", "сияқты"): add("kk-a1.postpositions")
        if l in ("үст", "аст", "жан", "іш", "алд", "арт", "ара"): add("kk-a1.place-words")
        if "num" in g or l in NUM: add("kk-a1.numbers")
    if "керек" in low and any("ger" in g for _, _, g in words) or "bolmaidy" in used: add("kk-a1.must")
    if not c: add("copula" if not any(set(g) & {"aor", "ifi", "imp"} for _, _, g in words) else "kk-a1.verb-last")
    return c[:4]
NUM = "бір екі үш төрт бес алты жеті сегіз тоғыз он жиырма отыз қырық елу алпыс жетпіс сексен тоқсан жүз мың".split()

# ---------- the literal line
PAST = dict(go="went", come="came", eat="ate", drink="drank", see="saw", buy="bought", read="read", write="wrote", speak="spoke", sleep="slept", give="gave", take="took", sit="sat", stand="stood", do="did", make="made", say="said", know="knew", get="got", swim="swam", sing="sang", leave="left", meet="met", find="found", hear="heard", run="ran", wear="wore", forget="forgot", be="was", teach="taught", feel="felt", send="sent", think="thought", pay="paid", sell="sold", tell="told", ride="rode", begin="began", put="put", live="lived", play="played", study="studied", lie="lay")
S3 = lambda v: "has" if v == "have" else "is" if v == "be" else v + "es" if re.search(r"(s|sh|ch|x|o)$", v) else v[:-1] + "ies" if re.search(r"[^aeiou]y$", v) else v + "s"
def past(v): return PAST.get(v) or (v + "d" if v.endswith("e") else v[:-1] + "ied" if re.search(r"[^aeiou]y$", v) else v + "ed")
SUBJ = {("p1", "sg"): "I", ("p1", "pl"): "we", ("p2", "sg"): "you", ("p2", "pl"): "you"}
def short(g): return re.split(r"[,;(]", g)[0].strip()
LIT = {"ол": "he/she", "мен": "I", "сен": "you", "сіз": "you", "біз": "we"}
OBJ = {"ол": "him/her", "мен": "me", "біз": "us"}
OWN = {"ол": "his/her", "мен": "my", "сен": "your", "сіз": "your", "біз": "our"}
def literal(word, lemma, g):
    g0, g = g, set(g)
    if lemma == "ма": return "(question)"
    if not lemma:
        if "cop" in g and g & {"p1", "p2"}: return re.sub(r"(мын|мін|бын|бін|пын|пін|сың|сің|сыз|сіз|мыз|міз|быз|біз|пыз|піз)$", "", EDGE.sub("", word)) + (" I-am" if "p1" in g and "pl" not in g else " we-are" if "p1" in g else " you-are")
        case = next((p for c, p in (("loc", "in"), ("dat", "to"), ("abl", "from"), ("ins", "with"), ("gen", "of")) if c in g), None)
        rs = readings(word)
        if case and rs: return f"{case} {rs[0][0].capitalize()}"
        return EDGE.sub("", word)
    if lemma in LIT: return LIT[lemma] if len(g & {"loc", "dat", "abl", "ins", "gen", "acc"}) == 0 else next(p for c, p in (("loc", "at "), ("dat", "to "), ("abl", "from "), ("ins", "with "), ("gen", ""), ("acc", "")) if c in g) + {"gen": OWN, "x": OBJ}["gen" if "gen" in g else "x"].get(lemma, LIT[lemma])
    b = short(allgloss.get(lemma, "")) or EDGE.sub("", word)
    per = next(((p, "pl" if "pl" in g0[g0.index(p):] else "sg") for p in ("p1", "p2") if p in g), None)
    subj = SUBJ.get(per)
    if b.startswith("to ") and ("v" in g or "vaux" in g):
        v, _, tail = b[3:].partition(" "); tail = " " + tail if tail else ""
        neg = "neg" in g
        if "aor" in g: return f"{subj} {'don’t ' if neg else ''}{v}{tail}" if subj else (f"doesn’t {v}{tail}" if neg else S3(v) + tail)
        if "ifi" in g: x = f"didn’t {v}{tail}" if neg else past(v) + tail; return f"{subj} {x}" if subj else x
        if "imp" in g: return ("don’t " if neg else "") + v + tail
        if "opt" in g and "p1" in g: return f"let {'us' if subj == 'we' else 'me'} {v}{tail}"
        if "prc_vol" in g: return f"{'my' if 'p1' in g or 'px1sg' in g else 'your' if 'p2' in g or 'px2sg' in g else 'his/her'} wish to {v}{tail}"
        if "gna_cond" in g or "prc_cond" in g: return f"if {subj or 'he/she'} {v}{tail}"
        if g & {"gna_perf", "prc_perf", "prc_impf", "gna_impf"}: return f"{v}{tail}-ing"
        if "ger" in g: b = f"to {v}{tail}"
    own = next((o for t, o in (("px1sg", "my"), ("px2sg", "your"), ("px1pl", "our"), ("px2pl", "your"), ("px3sp", "its")) if t in g), None)
    if "pl" in g and not g & {"cop", "prn"} and not b.endswith("s"): b = {"child": "children", "person": "people", "man": "men", "woman": "women"}.get(b, b[:-1] + "ies" if re.search(r"[^aeiou]y$", b) else b + "es" if re.search(r"(sh|ch|x)$", b) else b + "s")
    if own: b = f"{own} {b}"
    for t, pre in (("loc", "at "), ("dat", "to "), ("abl", "from "), ("ins", "with "), ("gen", "of "), ("acc", "")):
        if t in g: b = pre + b; break
    if "cop" in g and subj and lemma != "емес": b = f"{b} {subj}-am" if subj == "I" else f"{b} {subj}-are"
    if lemma == "емес": b = "not" + (f" {subj}-am" if subj == "I" else f" {subj}-are" if subj else "")
    return b

# ---------- wrong versions (real learner mistakes; kept only when the analyser refuses the form)
FLIP = str.maketrans("аыеіғгқк", "еіаыгғкқ")
SLIP = {"ә": "а", "қ": "к", "ғ": "г", "ң": "н", "ө": "о", "ұ": "у", "ү": "у", "і": "и"}
CONS = {"д": "т", "т": "д", "л": "д", "н": "д", "м": "п", "б": "м", "п": "м", "ғ": "қ", "қ": "ғ", "г": "к", "к": "г"}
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
seen_text = {}
uses = {}
def h(x): return int(hashlib.sha1(x.encode()).hexdigest(), 16)
def check_letters(text, at):
    if LEVEL != "a1": return
    bad = sorted({c for c in re.sub(r"\{[^}]*\}", "", text).lower() if re.match(r"[а-яёәғқңөұүһі]", c)} - set(letters))
    if bad: errors.append(f"{at} letters not taught yet: {' '.join(bad)} in \"{text[:50]}\"")
def check_script(text, at):
    if re.search(r"[a-zA-Z]", re.sub(r"\{[^}]*\}", "", text)): errors.append(f"{at} Latin letters in a Kazakh field: {text[:50]}")
def gap_for(words, s, fresh_first, sid):
    """Where the gap goes and its choices: the word the sentence is for, with met forms that can't stand there."""
    if "g" in s:
        w, _, o = s["g"].partition(":"); opts = [x.strip() for x in o.split(";")]
        i = next((i for i, (t, _, _) in enumerate(words) if bare(t) == bare(w)), None)
        if i is None: errors.append(f"{s['at']} gap word {w} isn't in the sentence"); return 0, opts
    else:
        cand = [i for i, (_, l, _) in enumerate(words) if l]
        if not cand:
            i = h(sid) % len(words); t = EDGE.sub("", words[i][0])
            return i, (spoilt(words[i][0], None) or [t + t[-1]])[:2]
        fresh = [i for i in cand if words[i][1] in fresh_first]
        i = min(fresh or cand, key=lambda j: (uses.get(("gap", words[j][1]), 0), -j)); opts = []
        t, l, g = words[i]; who = person_swap(words); low = {bare(w) for w, _, _ in words}
        met = [(f, v) for f, v in forms.items() if f not in low]
        G = set(g)
        if l == "ма": opts = [x for x in ("ма", "ме", "ба", "бе", "па", "пе") if x != bare(t) and x in forms]
        elif fin(g):
            same = [f for f, (ll, gg) in met if ll == l and fin(gg) and persnum(gg) != persnum(g)]
            other = [f for f, (ll, gg) in met if ll != l and fin(gg) and persnum(gg)[:1] != persnum(g)[:1] and set(gg) & {"p1", "p2"}]
            opts = same + sorted(other, key=lambda f: h(sid + f))
        if len(opts) < 2:
            # forms that can't stand in a noun's, adjective's or adverb's place: a verb in the first or second person, then a possessor
            verbs = [f for f, (ll, gg) in met if fin(gg) and set(gg) & {"p1", "p2"} and ("v" in gg) and "cop" not in gg]
            own = [f for f, (ll, gg) in met if "gen" in gg and "cop" not in gg] if i == len(words) - 1 else []
            cops = [f for f, (ll, gg) in met if "cop" in gg and set(gg) & {"p1", "p2"}] if i < len(words) - 1 else []
            asks = [f for f, (ll, gg) in met if ll == "ма"] if i == 0 else []
            for pool in (verbs, cops, own, asks, [f for f, (ll, gg) in met if ll not in (l,) and ll in ("сен", "мен", "сіз") and i == len(words) - 1]):
                opts += [f for f in sorted(pool, key=lambda f: h(sid + f)) if f not in opts]
        if len(opts) < 2: opts += spoilt(words[i][0], words[i][1])
    uses[("gap", words[i][1])] = uses.get(("gap", words[i][1]), 0) + 1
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
            if len(options) < 2: errors.append(f"{s['at']} no second choice for the gap"); options.append(right + "н")
            if "w" in s: wrong = [x.strip() for x in s["w"].split(";")]
            else:
                wrong = []
                order = sorted(range(len(words)), key=lambda j: (words[j][1] not in fr, -len(bare(words[j][0]))))
                who = person_swap(words)
                fi = next((j for j, (w, l, g) in enumerate(words) if l and fin(g)), None)
                if who and fi is not None:
                    alt = [f for f, (ll, gg) in forms.items() if ll == words[fi][1] and fin(gg) and persnum(gg) != persnum(words[fi][2]) and bare(words[fi][0]) != f and (who != "ол" or persnum(gg)[0] != "p3")]
                    if alt: wrong.append(" ".join(put(words, fi, alt[0])))
                for j in order:
                    if len(wrong) >= 2: break
                    for x in spoilt(words[j][0], words[j][1])[:1]: wrong.append(" ".join(put(words, j, x)))
                wrong = list(dict.fromkeys(wrong))[:2]
                if not wrong: errors.append(f"{s['at']} no wrong version found: write one (w=…)"); wrong = ["—"]
            lit = [[x.strip()] for x in s["l"].split("/")] if "l" in s else []
            if not lit:
                k = 0
                while k < len(words):
                    # a phrase is one chunk of the literal line
                    cid = next((c for c in used if re.findall(r"[\w-]+", allchunks[c]["text"].lower()) == [bare(w) for w, _, _ in words[k:k + len(re.findall(r'[\w-]+', allchunks[c]['text']))]]), None)
                    if cid: lit.append([allchunks[cid]["en"].split(";")[0].split(" (")[0]]); k += len(re.findall(r"[\w-]+", allchunks[cid]["text"]))
                    else: lit.append([literal(*words[k])]); k += 1
            items.append(dict(id=sid, topic=L["theme"], concepts=concepts_of(words, used), **({"chunks": used} if used else {}), text=" ".join(w[0] for w in ws) + punct, means=s["en"], words=ws, punct=punct, literal=lit, english=None, moved=[], wrong=wrong, gap=dict(index=gi, options=options)))
        lessons.append(dict(id=L["id"], title=L["title"], unit=u["id"], theme=L["theme"], words=[dict(lemma=w, forms=lforms.get(w, [w]), means=notes_of[w] or glossary[w]) for w in L["words"]], phrases=L["phrases"], concept=L["concept"], items=ids))
        if L["letters"]: script.append(dict(lesson=f"kk-{LEVEL}/{L['id']}", letters=L["letters"]))
    for st in u["stories"]:
        out = []
        for l in st["lines"]:
            check_letters(l["kk"], l["at"]) if False else None
            check_script(l["kk"], l["at"])
            words, used = parse(l["kk"], l["at"], None, st["glossed"], usable=None)
            out.append(dict(who=l["who"], text=" ".join(w for w, _, _ in words), means=l["en"], words=[[w, *([x] if x else [])] for w, x, _ in words], **({"chunks": used} if used else {})))
        qs = []
        for q, o in st["questions"]:
            k = h(st["id"] + q) % len(o); r = o[1:]; r.insert(k, o[0]); qs.append(dict(q=q, options=r, answer=k))
        stories.append(dict(id=st["id"], title=st["title"], lines=out, glossed=st["glossed"], questions=qs))
    for t in u["tasks"]:
        words, used = parse(t["model"], t["at"])
        low = " ".join(bare(w) for w, _, _ in words)
        for p in t["parts"]:
            if not any(bare(a) in low or all(x in low for x in a.lower().split("…")) for a in p["accept"]): errors.append(f"{t['at']} the model answer lacks: {p['says']}")
        tasks.append(dict(id=t["id"], kind="speaking", prompt=t["prompt"], parts=t["parts"], model=dict(text=" ".join(w for w, _, _ in words), words=[[w, *([x] if x else [])] for w, x, _ in words], **({"chunks": used} if used else {}))))

meta = json.load(open(f"{HERE}/levels.json", encoding="utf8"))[LEVEL]
pack = dict(format="lexicommons-pack", version=2, id=f"kk-{LEVEL}", name=meta["name"], about=meta["about"], language="kk", topics=meta["topics"], words=glossary, chunks=chunks, patterns=meta["patterns"], items=items, lessons=lessons, units=[dict(id=u["id"], title=u["title"]) for u in units], stories=stories, tasks=tasks)
pack = {k: pack[k] for k in ("format", "version", "id", "name", "about", "language")} | {"from": "en"} | {k: v for k, v in pack.items() if k not in ("format", "version", "id", "name", "about", "language")}
json.dump(pack, open(f"{ROOT}/packs/kk-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump({u["id"]: dict(story=u["stories"][0]["id"], task=u["tasks"][0]["id"]) for u in units}, open(f"{HERE}/stops-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
L = {x["letter"]: x for x in json.load(open(f"{HERE}/letters.json", encoding="utf8"))}
if script: json.dump(dict(about="Which letters each lesson teaches, before its words: no pack field holds them yet (progress.md, Format gaps). latin: the 2021 alphabet.", lessons=[dict(lesson=x["lesson"], letters=[L[c] for c in x["letters"]]) for x in script]), open(f"{ROOT}/extras/script-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Bayan-Ulgii forms: shown as a note and accepted as an answer, never taught (strategy, Content). source: where the form is documented, or \"to check\" with the ABH team.", variants=ulgii), open(f"{ROOT}/extras/ulgii-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Word types, and typical mistakes with a short reason (strategy, Feedback that explains): no pack field yet.", types={w: wtype[w] for w in glossary if wtype[w]}, mistakes=mistakes), open(f"{ROOT}/extras/details-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
json.dump(dict(about="Sentences that Kazakh writes with a dash between two nouns (Астана — қала). A pack's words can't hold a dash that stands alone, so the pack leaves it out (progress.md, Format gaps).", sentences=dashes), open(f"{ROOT}/extras/dashes-{LEVEL}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
an_.save() if LEVEL == "a1" else None
if len(sys.argv) > 2: print("in fewer than 3:", " ".join(f"{w}:{uses.get(w, 0)}" for w in [*glossary, *("c:" + c for c in chunks)] if uses.get(w, 0) < 3))
few = [w for w in [*glossary, *("c:" + c for c in chunks)] if uses.get(w, 0) < 2]
print(f"{len(units)} units, {len(lessons)} lessons, {len(glossary)} words, {len(chunks)} phrases, {sum(1 for x in lessons if x['concept'])} ideas, {len(items)} sentences, {len(stories)} stories, {len(tasks)} tasks")
print("in fewer than 2 sentences:", " ".join(few) or "none")
print("forms the analyser doesn't know (checked by hand):", "; ".join(f"{w} [{a}]" for w, a in unnamed.items()) or "none")
for e in errors: print("ERROR", e)
sys.exit(1 if errors else 0)

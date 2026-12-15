#!/usr/bin/env python3
"""Writes ../courses/kk.json: the written level's units from its pack, the planned ones from PLANNED below.   python3 plan.py
A story or speaking task stands after the first lesson, from the second on, that has taught everything it uses, and never two between the same lessons."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
A1 = dict(  # unit: (place, can-do)
 salem=("almaty", "Greet people, say who you are, and ask someone’s name politely or as a friend"),
 qalaisyn=("taldyqorgan", "Ask how people are, say where you’re from and where you live, and which languages you speak, with сен or сіз"),
 otbasy=("taraz", "Talk about your family: who they are, how old they are and what they do"),
 dastarqan=("shymkent", "Order food and drink politely, ask for things at the table and say what you like"),
 bazar=("turkistan", "Shop at a market: ask prices, name colours and quantities, and buy something or say no politely"),
 uaqyt=("qyzylorda", "Tell the time, name the days and arrange to meet"),
 qalada=("astana", "Find places in a town, ask the way and use buses, trains and taxis"),
 ui=("aqtobe", "Describe a home and say where things are"),
 kun=("qostanai", "Describe your day and say what you’re doing right now"),
 zhumys=("qaragandy", "Say what your job is and what you can do, and follow a Kazakh lesson"),
 adam=("pavlodar", "Describe people: how they look, what they’re like and what they wear"),
 **{"bos-uaqyt": ("petropavl", "Talk about hobbies, say what you want to do, and invite someone"),
    "aua-raiy": ("semei", "Talk about the weather, the seasons, nature and animals"),
    "densaulyq": ("oskemen", "Say what hurts, ask for help and understand simple advice"),
    "sapar": ("olgii", "Say what you did on a trip, fill in a form, and write a short postcard")})
PLANNED = json.load(open(f"{HERE}/planned.json", encoding="utf8"))
J = lambda f: json.load(open(f, encoding="utf8")) if os.path.exists(f) else None
packs = {l: J(f"{ROOT}/packs/kk-{l}.json") for l in ("a1", "a2", "b1")}; packs = {l: p for l, p in packs.items() if p}
units, prev, known = [], None, set()
uses = lambda lines: {x for l in lines for x in [w[1] for w in l["words"] if len(w) > 1] + ["c:" + c for c in l.get("chunks", [])]}
def written(level, uid):
    """A written unit's path: its lessons, with the story and the speaking tasks (nearly always one) where their words are known."""
    pack = packs[level]; of = J(f"{HERE}/stops-{level}.json")[uid]  # unit → its story and tasks (written by build.py)
    story = {s["id"]: s for s in pack["stories"]}; task = {t["id"]: t for t in pack["tasks"]}; path, st = [], story[of["story"]]
    known.update("c:" + c for c in pack["chunks"] if c not in {p for l in pack["lessons"] for p in l["phrases"]})  # phrases of earlier levels
    stops = [("story", st["id"], uses(st["lines"]) - set(st["glossed"]))] + [("speaking", t, uses([task[t]["model"]])) for t in of["tasks"]]; left = list(stops)
    ls = [l for l in pack["lessons"] if l["unit"] == uid]
    for n, l in enumerate(ls, 1):
        path.append({"lesson": f"kk-{level}/{l['id']}"}); known.update({w["lemma"] for w in l["words"]} | {"c:" + p for p in l["phrases"]})
        if n >= 2:
            ready = [x for x in left if x[2] <= known]
            # one of them between lessons where its words allow (the strands mixed), the others later; all at the end otherwise
            for x in ready if n == len(ls) else ready[:1]: path.append({x[0]: f"kk-{level}/{x[1]}"}); left.remove(x)
    assert not left, (uid, [(x[1], x[2] - known) for x in left])
    return path + [{"speed": True}, {"test": True}]
for u in packs["a1"]["units"]:
    units.append(dict(id=u["id"], title=u["title"], canDo=A1[u["id"]][1], place=A1[u["id"]][0], needs=[prev] if prev else [], path=written("a1", u["id"]))); prev = u["id"]
for p in PLANNED:
    L = f"kk-{p['level']}"; i = p["id"]; done = p["level"] in packs and any(u["id"] == i for u in packs[p["level"]]["units"])
    units.append(dict(id=i, title=p["title"], canDo=p["canDo"], place=p["place"], needs=p.get("needs") or [prev],
        **({"optional": True} if p.get("optional") else {}),
        path=written(p["level"], i) if done else [{"lesson": f"{L}/{i}-1"}, {"lesson": f"{L}/{i}-2"}, {"story": f"{L}/{i}-story"}, {"lesson": f"{L}/{i}-3"}, {"lesson": f"{L}/{i}-4"}, {"speaking": f"{L}/{i}-task"}, {"lesson": f"{L}/{i}-5"}, {"speed": True}, {"test": True}]))
    if not p.get("optional"): prev = i
json.dump({"format": "abh-course", "version": 2, "language": "kk", "map": "kazakh", "units": units, "removed": []}, open(f"{ROOT}/courses/kk.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(units), "units")

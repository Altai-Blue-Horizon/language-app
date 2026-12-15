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
pack = json.load(open(f"{ROOT}/packs/kk-a1.json", encoding="utf8"))
units, prev, known = [], None, set()
story = {s["id"]: s for s in pack["stories"]}; task = {t["id"]: t for t in pack["tasks"]}
of = json.load(open(f"{HERE}/stops-a1.json", encoding="utf8"))  # unit → its story and task (written by build.py)
uses = lambda lines: {x for l in lines for x in [w[1] for w in l["words"] if len(w) > 1] + ["c:" + c for c in l.get("chunks", [])]}
for u in pack["units"]:
    path, st, tk = [], story[of[u["id"]]["story"]], task[of[u["id"]]["task"]]
    need = {"story": uses(st["lines"]) - set(st["glossed"]), "speaking": uses([tk["model"]])}
    ref = {"story": st["id"], "speaking": tk["id"]}; left = ["story", "speaking"]
    ls = [l for l in pack["lessons"] if l["unit"] == u["id"]]
    for n, l in enumerate(ls, 1):
        path.append({"lesson": f"kk-a1/{l['id']}"}); known |= {w["lemma"] for w in l["words"]} | {"c:" + p for p in l["phrases"]}
        if n >= 2 and n < len(ls) or n == len(ls):
            ready = [k for k in left if need[k] <= known]
            # one of the two between lessons where its words allow (the strands mixed), the other later; both at the end otherwise
            for kind in ready if n == len(ls) else ready[:1]: path.append({kind: f"kk-a1/{ref[kind]}"}); left.remove(kind)
    assert not left, (u["id"], left, need["story"] - known)
    units.append(dict(id=u["id"], title=u["title"], canDo=A1[u["id"]][1], place=A1[u["id"]][0], needs=[prev] if prev else [], path=path + [{"speed": True}, {"test": True}])); prev = u["id"]
for p in PLANNED:
    L = f"kk-{p['level']}"; i = p["id"]
    units.append(dict(id=i, title=p["title"], canDo=p["canDo"], place=p["place"], needs=p.get("needs") or [prev],
        **({"optional": True} if p.get("optional") else {}),
        path=[{"lesson": f"{L}/{i}-1"}, {"lesson": f"{L}/{i}-2"}, {"story": f"{L}/{i}-story"}, {"lesson": f"{L}/{i}-3"}, {"lesson": f"{L}/{i}-4"}, {"speaking": f"{L}/{i}-task"}, {"lesson": f"{L}/{i}-5"}, {"speed": True}, {"test": True}]))
    if not p.get("optional"): prev = i
json.dump({"format": "abh-course", "version": 2, "language": "kk", "map": "kazakh", "units": units, "removed": []}, open(f"{ROOT}/courses/kk.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(units), "units")

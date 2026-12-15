#!/usr/bin/env python3
"""Writes ../plan.md from courses/kk.json, the A1 pack, the packs, planned.json and plan-intro.md."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H)
J = lambda p: json.load(open(p, encoding="utf8"))
course, pack, planned, places = J(f"{R}/courses/kk.json"), J(f"{R}/packs/kk-a1.json"), {p["id"]: p for p in J(f"{H}/planned.json")}, J(f"{R}/places/kk.json")["places"]
script = {x["lesson"]: [l["letter"] for l in x["letters"]] for x in J(f"{R}/extras/script-a1.json")["lessons"]}
cat = dict(pack["patterns"]); names = {"copula": "I am, you are", "vowel-harmony": "Vowel harmony", "ablative": "From", "present-future": "Present and future", "negation": "Not", "locative": "In, at, on", "possessive": "My, your", "bar-zhoq": "Have: бар, жоқ", "genitive": "Of", "instrumental": "With, by", "dative": "To, for", "accusative": "The object", "question": "Questions", "plural": "More than one", "present-continuous": "Right now", "ability": "Can", "want": "Want to", "past": "The past"}
o = [open(f"{H}/plan-intro.md", encoding="utf8").read().rstrip(), "", "## A1, unit by unit (written)", ""]
for n, u in enumerate(course["units"][:len(pack["units"])], 1):
    o += [f"### {n}. {u['title']} · {places[u['place']]['name']}", "", f"**Can do:** {u['canDo']}.", "", "| Lesson | Letters | Idea | New words and phrases |", "| --- | --- | --- | --- |"]
    for s in u["path"]:
        if "lesson" in s:
            l = next(x for x in pack["lessons"] if x["id"] == s["lesson"].split("/")[1]); c = l["concept"] and l["concept"]["pattern"]
            o.append(f"| {l['title']} | {' '.join(script.get(s['lesson'], [])) or '–'} | {(cat[c]['name'] if c in cat else names[c]) if c else '–'} | {', '.join([pack['chunks'][p]['text'] for p in l['phrases']] + [w['lemma'] for w in l['words']])} |")
    st = next(x for x in pack["stories"] if any(s.get("story", "").endswith("/" + x["id"]) for s in u["path"])); tk = next(x for x in pack["tasks"] if any(s.get("speaking", "").endswith("/" + x["id"]) for s in u["path"]))
    o += ["", f"Story: *{st['title']}*. Task: {tk['prompt']}", ""]
for lv, name in (("a2", "A2"), ("b1", "B1")):
    pk = J(f"{R}/packs/kk-{lv}.json"); cat = {**cat, **pk["patterns"]}; of = J(f"{H}/stops-{lv}.json")
    us = [u for u in course["units"] if planned.get(u["id"], {}).get("level") == lv]
    o += [f"## {name}, unit by unit (written)", ""]
    for n, u in enumerate(us, 1):
        o += [f"### {n}. {u['title']} · {places[u['place']]['name']}", "", f"**Can do:** {u['canDo']}.", "", "| Lesson | Idea | New words and phrases |", "| --- | --- | --- |"]
        for l in (x for x in pk["lessons"] if x["unit"] == u["id"]):
            c = l["concept"] and l["concept"]["pattern"]
            o.append(f"| {l['title']} | {(cat[c]['name'] if c in cat else names[c]) if c else '–'} | {', '.join([pk['chunks'][p]['text'] for p in l['phrases']] + [w['lemma'] for w in l['words']])} |")
        st = next(x for x in pk["stories"] if x["id"] == of[u["id"]]["story"]); tk = [x for x in pk["tasks"] if x["id"] in of[u["id"]]["tasks"]]
        o += ["", f"Story: *{st['title']}*. Task: {' / '.join(t['prompt'] for t in tk)}", ""]
open(f"{R}/plan.md", "w", encoding="utf8").write("\n".join(o) + "\n")

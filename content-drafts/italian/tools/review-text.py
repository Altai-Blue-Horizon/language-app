# A draft pack as plain text for a reviewer: python3 -I review-text.py <pack.json> <first unit no> <last unit no>
import json, sys
p = json.load(open(sys.argv[1]))
a, b = int(sys.argv[2]) - 1, int(sys.argv[3])
items = {i["id"]: i for i in p["items"]}
course = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else None
paths = {u["id"]: u for u in course["units"]} if course else {}
stories = {s["id"]: s for s in p["stories"]}
tasks = {t["id"]: t for t in p["tasks"]}
for u in p["units"][a:b]:
    plan = paths[u["id"]]
    print(f"\n######## UNIT {u['id']} — {u['title']} — {plan['canDo']} ({plan['place']})")
    for stop in plan["path"]:
        kind, ref = next(iter(stop.items()))
        if kind == "lesson":
            l = next(x for x in p["lessons"] if x["id"] == ref.split("/")[1])
            print(f"\n== LESSON {l['id']} — {l['title']}")
            if l["concept"]: print("GRAMMAR:", p["patterns"].get(l["concept"]["pattern"], {}).get("name", l["concept"]["pattern"]), "—", l["concept"]["line"])
            for w in l["words"]: print(f"WORD {(w.get('article') or '')} {w['lemma']} [{'/'.join(w['forms'])}] — {w['means']}")
            for c in l["phrases"]: print(f"PHRASE {p['chunks'][c]['text']} — {p['chunks'][c]['en']} — {p['chunks'][c]['about']}")
            for i in l["items"]:
                i = items[i]
                print(f"{i['id']}: {i['text']} = {i['means']}")
                if "gap" not in i: print(f"   (no gap)   wrong: {' ~ '.join(i['wrong'])}   word for word: {' | '.join(c[0] for c in i['literal'])}"); continue
                gap = i["words"][i["gap"]["index"]][0]
                print(f"   gap «{gap}»: {' / '.join(i['gap']['options'])}   wrong: {' ~ '.join(i['wrong'])}   word for word: {' | '.join(c[0] for c in i['literal'])}")
        elif kind == "story":
            s = stories[ref.split("/")[1]]
            print(f"\n== STORY {s['id']} — {s['title']}   glossed: {s['glossed']}")
            for x in s["lines"]: print(f"{x.get('who','')}: {x['text']} = {x['means']}")
            for q in s["questions"]: print(f"? {q['q']} — {' / '.join(q['options'])} — right: {q['options'][q['answer']]}")
        elif kind == "speaking":
            t = tasks[ref.split("/")[1]]
            print(f"\n== SPEAKING {t['id']}: {t['prompt']}")
            for x in t["parts"]: print(f"- {x['says']}: {' | '.join(x['accept'])}")
            print("MODEL:", t["model"]["text"])

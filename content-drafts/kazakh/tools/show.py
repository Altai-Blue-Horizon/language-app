#!/usr/bin/env python3
"""Prints a pack's sentences with what the build derived, for review.   python3 show.py a1 [unit id]"""
import json, sys, os
p = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "packs", f"kk-{sys.argv[1]}.json"), encoding="utf8"))
items = {i["id"]: i for i in p["items"]}
for l in p["lessons"]:
    if len(sys.argv) > 2 and l["unit"] not in sys.argv[2:]: continue
    print(f"== {l['id']} ({l['title']})")
    for i in (items[x] for x in l["items"]):
        print(f"{i['id']} {i['text']} | {i['means']} | {'/'.join(x[0] for x in i['literal'])} | WRONG {' ; '.join(i['wrong'])} | GAP {' / '.join(i['gap']['options'])} | {','.join(i['concepts'])}")

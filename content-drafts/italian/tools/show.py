# Prints a draft pack for reading: python3 -I show.py <pack.json> [from] [to] [lit]
import json, sys
p = json.load(open(sys.argv[1]))
a, b = int(sys.argv[2] if len(sys.argv) > 2 else 0), int(sys.argv[3] if len(sys.argv) > 3 else 10**6)
lit = len(sys.argv) > 4
for i in p["items"][a:b]:
    print(i["id"], i["text"], "=", i["means"], "|", "/".join(i["gap"]["options"]), "|", " ~ ".join(i["wrong"]), ("| " + " / ".join(c[0] for c in i["literal"])) if lit else "")

"""The Kazakh word analyser the drafts are checked with: apertium-kaz (GPL-3.0, https://github.com/apertium/apertium-kaz), an outside
tool that isn't copied here. Answers are kept in analyses.json, so the build runs without it as long as no new word form is written.
Set up (once, about a minute):  pip install hfst;  git clone --depth 1 https://github.com/apertium/apertium-kaz <dir>
Then:                           python3 analyser.py setup <dir> <out.ol>;  export KAZ_OL=<out.ol>
"""
import json, os, sys, glob, types
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "analyses.json")

def _hfst():
    if "imp" not in sys.modules and sys.version_info >= (3, 12):  # hfst's wheel still asks for imp, gone since Python 3.12
        import importlib.util
        m = types.ModuleType("imp"); m.C_EXTENSION = 3
        def find_module(n, paths):
            for p in paths:
                g = glob.glob(os.path.join(p, n + "*.so"))
                if g: return open(g[0], "rb"), g[0], None
            raise ImportError(n)
        def load_module(n, fp, path, desc):
            s = importlib.util.spec_from_file_location(n, path); mod = importlib.util.module_from_spec(s)
            sys.modules[n] = mod; s.loader.exec_module(mod); return mod
        m.find_module, m.load_module = find_module, load_module
        sys.modules["imp"] = m
    import hfst
    return hfst

def setup(src, out):
    h = _hfst()
    g = h.compile_lexc_file(os.path.join(src, "apertium-kaz.kaz.lexc"))
    tw = out + ".twol"
    # Both kinds of rule conflicts are resolved: without it the compiled rules refuse right words (үйге, баласы).
    h.compile_twolc_file(os.path.join(src, "apertium-kaz.kaz.twol"), tw, silent=True, resolve_left_conflicts=True, resolve_right_conflicts=True)
    s = h.HfstInputStream(tw); rules = []
    while not s.is_eof(): rules.append(s.read())
    g.compose_intersect(tuple(rules)); g.minimize(); g.invert(); g.convert(h.ImplementationType.HFST_OL_TYPE)
    o = h.HfstOutputStream(filename=out, type=h.ImplementationType.HFST_OL_TYPE); o.write(g); o.close()

class Analyser:
    def __init__(self):
        self.cache = json.load(open(CACHE, encoding="utf8")) if os.path.exists(CACHE) else {}
        self.t = None; self.asked = set()
    def __call__(self, w):
        self.asked.add(w)
        if w in self.cache: return self.cache[w]
        if self.t is None:
            ol = os.environ.get("KAZ_OL")
            if not ol: raise SystemExit(f'"{w}" was never analysed: set the analyser up (see the top of analyser.py).')
            self.t = _hfst().HfstInputStream(ol).read()
        found = sorted({a for a, _ in self.t.lookup(w)})
        self.cache[w] = found
        return found
    def save(self):
        with open(CACHE, "w", encoding="utf8") as f:
            json.dump({w: self.cache[w] for w in sorted(self.cache)}, f, ensure_ascii=False, indent=0)

if __name__ == "__main__":
    if sys.argv[1:2] == ["setup"]: setup(sys.argv[2], sys.argv[3])
    else:
        a = Analyser()
        for w in sys.argv[1:]: print(w, a(w))

# The Vocabulary hub in a phone-sized browser (vocab/hub-page.js, vocab/session-page.js; strategy, "The first launch"; mockups approved 15 Dec
# 2026): the tab; the hub's numbers, Review and Learn, the sets in course order; a whole batch learned (each word its card, recognised twice,
# found twice, typed twice), planted at tier 1; the next day its review, every word typed, climbing to tier 2; a word's page; a set's page and
# Test me. Saves screenshots to /tmp/vocab-*.png.
#   python3 tests/e2e/vocab.py   (serves public/ and a library built for it itself, the account answered by a stand-in; exit 0 = pass)
# PLANT=1 runs it on a planted mistake (each word typed once only before it's planted): it must fail.
import json, os, re, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8795
BASE = f"http://localhost:{PORT}"
PACK = json.load(open(os.path.join(ROOT, "packs/it-a1.json")))
TEXT = {f"w:{lemma}": lemma for lemma in PACK["words"]}
for lesson in PACK["lessons"]:
    for word in lesson.get("words", []):
        TEXT[f"w:{word['lemma']}"] = word["lemma"]
for key, chunk in PACK["chunks"].items():
    TEXT[f"c:{key}"] = chunk["text"]
ME = '{"user":{"id":"u-e2e","name":"Aigerim"},"roles":[],"accountSync":false,"features":{},"plan":null,"passkeys":[],"providers":{}}'

failures = []
def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        failures.append(what)

def api(route):
    if route.request.url.split("?")[0].endswith("/api/me"):
        route.fulfill(status=200, content_type="application/json", body=ME)
    else:
        route.fulfill(status=503, content_type="application/json", body='{"error":"not here"}')

site = tempfile.mkdtemp(prefix="vocab-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
if os.environ.get("PLANT"):
    learn = os.path.join(site, "js/vocab/learn.js")
    text = open(learn).read()
    assert "export const NEED = [2, 2, PLANT_TYPINGS];" in text
    open(learn, "w").write(text.replace("export const NEED = [2, 2, PLANT_TYPINGS];", "export const NEED = [2, 2, 1];"))
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

shots = set()  # the kinds of question already pictured (/tmp/vocab-q-<kind>.png), and a miss (/tmp/vocab-miss.png)
def play(page, wrong=lambda kind, unit, n: False, limit=200):
    """Answers the session on the screen until its end; wrong(kind, unit, n) says which to miss. Returns the questions [(kind, unit)]."""
    asked = []
    for _ in range(limit):
        page.wait_for_selector(".lx-hub-session[data-kind]")
        # A tap within a moment of the screen changing is let go (a double tap): as a person would, after a moment.
        page.wait_for_timeout(320)
        kind = page.get_attribute(".lx-hub-session", "data-kind")
        unit = page.get_attribute(".lx-hub-session", "data-unit")
        if kind == "end":
            return asked
        asked.append((kind, unit))
        miss = wrong(kind, unit, len(asked))
        if kind not in shots:
            shots.add(kind)
            page.wait_for_timeout(250)
            page.screenshot(path=f"/tmp/vocab-q-{kind}.png")
        if kind == "card":
            page.click(".lx-hub-session-foot .lx-hub-go")
            page.wait_for_function("(unit) => document.querySelector('.lx-hub-session')?.dataset.kind !== 'card' || document.querySelector('.lx-hub-session')?.dataset.unit !== unit", arg=unit)
            continue
        if kind in ("pick-picture", "pick-means", "pick-word"):
            if miss:
                page.click(f".lx-hub-session-body [data-unit]:not([data-unit='{unit}']) >> nth=0")
            else:
                page.click(f".lx-hub-session-body [data-unit='{unit}']")
        elif kind == "build":
            parts = page.evaluate("[...document.querySelectorAll('.lx-hub-session [data-part=arrange-bank] [data-part=tile]')].map((t) => t.dataset.word)")
            want = TEXT[unit].split(" ") if " " in TEXT[unit] else list(TEXT[unit])
            if miss:
                want = list(reversed(want))
            used = set()
            for part in want:
                i = next(i for i, word in enumerate(parts) if word == part and i not in used)
                used.add(i)
                page.click(f".lx-hub-session [data-part=arrange-bank] [data-part=tile] >> nth={i}")
            page.click(".lx-hub-session [data-part=arrange] button:has-text('Check'), .lx-hub-session-body button:has-text('Check')")
        elif kind == "type":
            page.fill(".lx-hub-input", "zzz" if miss else TEXT[unit])
            page.click(".lx-hub-session-foot .lx-hub-go")
        page.wait_for_selector(".lx-hub-result")
        page.wait_for_timeout(320)
        if miss and "miss" not in shots:
            shots.add("miss")
            page.screenshot(path="/tmp/vocab-miss.png")
        page.click(".lx-hub-session-foot .lx-hub-go")
        page.wait_for_selector(".lx-hub-result", state="detached")
    return asked

numbers = lambda page: page.eval_on_selector_all(".lx-hub-number strong", "els => els.map((e) => Number(e.textContent))")

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block", has_touch=True)
        page = context.new_page()
        page.clock.install(time=time.time())
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api/**", api)
        page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
        page.goto(f"{BASE}/app/#vocab", wait_until="networkidle")
        page.wait_for_timeout(5000)
        tabs = page.eval_on_selector_all("[data-part='tab-bar'] > [data-part='tab']", "els => els.map((e) => e.getAttribute('title'))")
        check("Vocabulary" in tabs, f"a Vocabulary tab ({tabs})")
        page.wait_for_selector(".lx-hub-set")
        sets = page.eval_on_selector_all(".lx-hub-set-title", "els => els.map((e) => e.textContent)")
        check(len(sets) > 140 and sets[0] == "Ciao!", f"the hub: every set of Italian A1 as a card, in the course's order ({len(sets)}, first {sets[:2]})")
        check(numbers(page) == [0, 0, 0] and page.is_disabled(".lx-hub-actions .lx-hub-go"), f"a clean start: 0 can recall, 0 learned, 0 due, nothing to review ({numbers(page)})")
        learn = page.inner_text(".lx-hub-actions .lx-hub-second")
        check("Ciao!" in learn, f"Learn goes on with the first set ({learn!r})")
        page.screenshot(path="/tmp/vocab-hub.png")

        # A batch, all right.
        page.click(".lx-hub-actions .lx-hub-second")
        page.wait_for_selector(".lx-hub-session")
        page.wait_for_timeout(300)
        page.screenshot(path="/tmp/vocab-card.png")
        asked = play(page)
        words = []
        for _, unit in asked:
            if unit not in words:
                words.append(unit)
        own = [(kind, unit) for kind, unit in asked]
        ladder = {unit: [kind for kind, one in own if one == unit] for unit in words[:5]}
        check(len(words) >= 5 and all(len(kinds) >= 7 and kinds[0] == "card" and kinds.count("type") >= 2 for kinds in ladder.values()), f"each word of the batch: its card, then at least six questions, typed twice ({ {u: k for u, k in list(ladder.items())[:2]} })")
        end = page.inner_text(".lx-hub-session-body")
        check("5 words planted" in end, f"the end: 5 words planted ({end[:80]!r})")
        page.screenshot(path="/tmp/vocab-planted.png")
        page.click(".lx-hub-session-foot .lx-hub-quiet")
        page.wait_for_timeout(800)
        check(numbers(page) == [0, 5, 0], f"the hub: 5 learned, none due today ({numbers(page)})")

        # The next day: the review, every word typed, each climbing to tier 2.
        page.clock.fast_forward("24:00:00")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(4000)
        page.wait_for_selector(".lx-hub-set")
        check(numbers(page)[2] == 5 and not page.is_disabled(".lx-hub-actions .lx-hub-go"), f"a day later the 5 are due ({numbers(page)})")
        page.click(".lx-hub-actions .lx-hub-go")
        page.wait_for_selector(".lx-hub-session")
        page.wait_for_timeout(300)
        page.screenshot(path="/tmp/vocab-review.png")
        reviewed = play(page)
        check(len(reviewed) == 5 and all(kind == "type" for kind, _ in reviewed), f"the review: each word once, typed from memory ({reviewed})")
        end = page.inner_text(".lx-hub-session-body")
        check("5 words reviewed" in end and "climbed a tier · 5" in end.lower(), f"the end: 5 reviewed, 5 climbed ({end[:120]!r})")
        page.screenshot(path="/tmp/vocab-review-end.png")
        page.click(".lx-hub-session-foot .lx-hub-quiet")
        page.wait_for_timeout(800)
        badges = page.eval_on_selector_all(".lx-hub-set >> nth=0 >> .lx-hub-badge", "els => els.map((e) => e.getAttribute('aria-label'))")

        # A set's page and a word's page.
        page.click(".lx-hub-set >> nth=0")
        page.wait_for_timeout(1000)
        tiers = page.eval_on_selector_all(".lx-hub-words .lx-hub-badge", "els => els.map((e) => e.getAttribute('aria-label'))")
        check(tiers.count("Tier 2") == 5, f"the set's page: the 5 words at tier 2, the rest not started ({tiers})")
        page.screenshot(path="/tmp/vocab-set.png")
        page.click(".lx-hub-words a >> nth=0")
        page.wait_for_timeout(800)
        word = page.inner_text(".lx-hub-wordpage")
        check("Tier 2" in word and "Next review" in word and "history" in word.lower(), f"a word's page: its tier, next review and history ({word[:160]!r})")
        page.screenshot(path="/tmp/vocab-word.png")

        # Test me on the second set: one wrong, the rest right; the right ones at tier 5.
        page.evaluate("location.hash = '#vocab'")
        page.wait_for_timeout(800)
        page.click(".lx-hub-set >> nth=1")
        page.wait_for_timeout(800)
        page.click(".lx-hub-actions .lx-hub-second")
        page.wait_for_selector(".lx-hub-session")
        tested = play(page, wrong=lambda kind, unit, n: n == 1)
        end = page.inner_text(".lx-hub-session-body")
        check(all(kind == "type" for kind, _ in tested) and f"You knew {len(tested) - 1} of {len(tested)}" in end, f"Test me: each word typed once; the end counts the ones known ({len(tested)} asked, {end[:60]!r})")
        page.screenshot(path="/tmp/vocab-test.png")
        page.click(".lx-hub-session-foot .lx-hub-quiet")
        page.wait_for_timeout(800)
        tiers = page.eval_on_selector_all(".lx-hub-words .lx-hub-badge", "els => els.map((e) => e.getAttribute('aria-label'))")
        check(tiers.count("Tier 5") == len(tested) - 1, f"…the words known start at tier 5 ({tiers})")

        # A double tap on Got it moves one screen on, never two: the cards come in the set's order, so one tap's next card is known first.
        def open_learning():
            page.evaluate("location.hash = '#vocab'")
            page.wait_for_timeout(800)
            page.click(".lx-hub-actions .lx-hub-second")
            page.wait_for_selector(".lx-hub-session[data-kind='card']")
            page.wait_for_timeout(320)
            return page.get_attribute(".lx-hub-session", "data-unit")
        first = open_learning()
        page.click(".lx-hub-session-foot .lx-hub-go")
        page.wait_for_function("(unit) => document.querySelector('.lx-hub-session')?.dataset.unit !== unit", arg=first)
        one_on = page.get_attribute(".lx-hub-session", "data-unit")
        page.wait_for_timeout(320)
        page.click(".lx-hub-session-head button")
        page.wait_for_timeout(300)
        check(open_learning() == first, "closed after one card, the batch starts again where it did")
        page.dblclick(".lx-hub-session-foot .lx-hub-go")
        page.wait_for_function("(unit) => document.querySelector('.lx-hub-session')?.dataset.unit !== unit", arg=first)
        page.wait_for_timeout(400)
        check(page.get_attribute(".lx-hub-session", "data-unit") == one_on, f"a double tap on Got it moves one screen on, never two ({one_on})")
        page.click(".lx-hub-session-head button")
        page.wait_for_timeout(300)

        # A miss while learning: the answer shown, the word back a level later.
        page.evaluate("location.hash = '#vocab'")
        page.wait_for_timeout(800)
        page.click(".lx-hub-actions .lx-hub-second")
        page.wait_for_selector(".lx-hub-session")
        missed = {}
        def miss_first_typing(kind, unit, n):
            if kind == "type" and not missed:
                missed[unit] = n
                return True
            return False
        asked = play(page, wrong=miss_first_typing)
        unit = next(iter(missed))
        after = [kind for kind, one in asked[missed[unit]:] if one == unit]
        check(after[:1] in (["pick-word"], ["build"]) and after.count("type") >= 2, f"a miss at a typing: the word comes back a level down, then typed twice ({after})")
        # The app's three tabs, and the Map, Statistics and the profile (Rafael, 18 Dec 2026: the switch).
        check(tabs[:3] == ["Map", "Vocabulary", "Statistics"] and len([tab for tab in tabs if tab != "Profile"]) == 3, f"three tabs: Map, Vocabulary, Statistics ({tabs})")
        page.evaluate("location.hash = '#map'")
        page.wait_for_selector(".lx-map-stop")
        page.wait_for_timeout(1200)
        units = page.eval_on_selector_all(".lx-map-unit > .lx-hub-label", "els => els.map((e) => e.textContent)")
        names = page.eval_on_selector_all(".lx-map-name", "els => els.map((e) => e.textContent)")
        nxt = page.inner_text(".lx-map-stop[data-next] .lx-map-name")
        check(len(units) == 22 and units[0].lower().startswith("unit 1 · ") and len(names) == len(sets), f"the Map: the 22 units with their places, every set a circle ({units[:1]}, {len(names)} circles)")
        learned = page.eval_on_selector_all(".lx-map-circle", "els => els.map((e) => e.getAttribute('aria-label'))")
        first_open = next((names[i] for i, label in enumerate(learned) if ": 0 of " in label), None)
        check(nxt == first_open, f"…its next is the first circle not started ({nxt!r} = {first_open!r})")
        page.screenshot(path="/tmp/vocab-map.png")
        page.click(".lx-map-stop[data-next] .lx-map-circle")
        page.wait_for_selector(".lx-hub-session[data-kind='card']")
        check(True, "tapping a circle opens its learning in the hub")
        blocked = page.evaluate("import('/js/shell/new-version.js').then((m) => m.reloadBlocked())")
        page.wait_for_timeout(320)
        page.click(".lx-hub-session-head button")
        page.wait_for_timeout(400)
        after = page.evaluate("import('/js/shell/new-version.js').then((m) => m.reloadBlocked())")
        check(blocked == "in progress" and after != "in progress", f"an app update waits while a session is open, not after ({blocked!r}, then {after!r})")
        page.evaluate("location.hash = '#stats'")
        page.wait_for_selector(".lx-stats-tiers")
        page.wait_for_timeout(600)
        stats = page.inner_text(".lx-hub")
        tiered = page.eval_on_selector_all(".lx-stats-tiers strong", "els => els.map((e) => Number(e.textContent))")
        check(len(tiered) == 10 and sum(tiered) == numbers(page)[1], f"Statistics: words on each of the 10 tiers, adding up to the words learned ({tiered}, {numbers(page)})")
        check("questions" in stats and page.locator(".lx-stats-bars").count() == 2, "…the questions of the last 14 days and the words due in the next 7")
        page.screenshot(path="/tmp/vocab-stats.png", full_page=True)
        page.get_by_role("button", name="Settings").click()
        page.wait_for_timeout(1000)
        profile = page.inner_text("main")
        check("Profile" in profile and "New words at once" in profile and "Words per review" in profile and "Study" not in profile.split("\n"), f"the profile: the hub's sizes, no old Study settings ({profile[:120]!r})")
        page.get_by_role("button", name="3", exact=True).click()
        page.screenshot(path="/tmp/vocab-profile.png")
        page.evaluate("location.hash = '#vocab'")
        page.wait_for_timeout(800)
        page.click(".lx-hub-set >> nth=5")
        page.wait_for_timeout(800)
        learn = page.inner_text(".lx-hub-actions .lx-hub-go")
        check("3 new words" in learn, f"…a batch of 3 chosen there is what Learn brings ({learn!r})")
        page.evaluate("localStorage.removeItem('lx.vocab.settings.v1')")
        page.evaluate("location.hash = '#today'")
        page.wait_for_timeout(800)
        check(page.locator(".lx-hub-sets").count() == 1 and page.url.endswith("#vocab"), f"an old address (#today) opens the hub, under its own address ({page.url})")

        # Pictures that can't come (offline before they were kept): a question about pictures is asked in words, never as empty tiles.
        page.route(re.compile(r".*/pictograms/[0-9]+\.png.*"), lambda route: route.abort())
        page.evaluate("caches.keys().then((keys) => Promise.all(keys.filter((key) => key.includes('pictures')).map((key) => caches.delete(key))))")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(3000)
        page.wait_for_selector(".lx-hub-set")
        empty = []
        def look(kind, unit, n):
            if kind in ("pick-picture", "pick-means") and page.locator(".lx-hub-session-body [data-part='picture-choices']").count():
                empty.append(unit)
            return False
        asked = []
        # (Which recognise questions are about pictures is the session's choice: sets are learned until one has come.)
        for nth in range(2, 14):
            page.evaluate("location.hash = '#vocab'")
            page.wait_for_timeout(800)
            page.click(f".lx-hub-set >> nth={nth}")
            page.wait_for_timeout(800)
            page.click(".lx-hub-actions .lx-hub-go")
            page.wait_for_selector(".lx-hub-session")
            asked += play(page, wrong=look)
            page.click(".lx-hub-session-foot .lx-hub-quiet")
            page.wait_for_timeout(400)
            if any(kind == "pick-picture" for kind, _ in asked):
                break
        check(any(kind == "pick-picture" for kind, _ in asked) and not empty, f"with no pictures, a picture question is asked in words ({sum(kind == 'pick-picture' for kind, _ in asked)} asked, {len(empty)} as empty tiles)")
        check(not errors, f"no errors on the page ({errors})")
        browser.close()
finally:
    server.kill()
    shutil.rmtree(site, ignore_errors=True)

print("all passed" if not failures else f"{len(failures)} failed")
sys.exit(1 if failures else 0)

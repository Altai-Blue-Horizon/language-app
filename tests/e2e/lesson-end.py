# The end of a lesson (session.js lessonEnd; Rafael, 14 Dec 2026: canvas "End of a lesson · A" with a touch of C), in a phone-sized browser
# with Italian's course: a newcomer plays Ciao!'s first session to its end, pressing what a learner presses (Got it on a new thing's card,
# I don't know or the first choice, Continue). Its end says "Bravo!", how far the lesson is ("x of 10 met", a bar of 10), the things met
# today with their tier badges (no tallies like 8/11, no old strength bars), and offers Go on, Practice and Back to the map. Then how a climb
# is drawn: a learner pressing at random can't make a word climb, so this copy of the app (only) reports one climb when the page asks
# (localStorage e2e.climb); the rule itself is scripts/test-lesson-summary.mjs's.
# Saves /tmp/lesson-end-*.png.
#   python3 tests/e2e/lesson-end.py   (serves public/ and a library itself; exit 0 = pass)   PLANT=1: the old end (tallies) (must fail)
import json, os, re, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8795
BASE = f"http://localhost:{PORT}"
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

pack = json.load(open(os.path.join(ROOT, "packs/it-a1.json")))
first = pack["lessons"][0]
site = tempfile.mkdtemp(prefix="lesson-end-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
if os.environ.get("PLANT"):
    path = os.path.join(site, "js/study/session.js")
    text = open(path).read().replace("if (plan.lesson && !plan.lesson.full && !tryOut) return lessonEnd(", "if (false) return lessonEnd(")
    open(path, "w").write(text)
# This copy only: a climb on request, to see how one is drawn.
summary = os.path.join(site, "js/study/lesson-summary.js")
text = open(summary).read()
text = text.replace("  return { met: met.length,", "  if (globalThis.localStorage?.getItem('e2e.climb') && met.length) climbed.push({ unit: met[0], from: 1, to: 2 });\n  return { met: met.length,")
text += "\nconst realClimbs = climbsAmong;\n"
text = text.replace("export function climbsAmong(units, before, after) {", "export function climbsAmong(units, before, after) {\n  if (globalThis.localStorage?.getItem('e2e.climbstep') && units.length) return [{ unit: units[0], from: 1, to: 2 }];")
open(summary, "w").write(text)
# This copy only: on request, every answer's units count (a learner pressing at random is never right), so a climb can be drawn.
session = os.path.join(site, "js/study/session.js")
text = open(session).read()
text = text.replace('kept.filter((row) => row.outcome === "right" && /^[wc]:/', "kept.filter((row) => (globalThis.localStorage?.getItem('e2e.climbstep') || row.outcome === \"right\") && /^[wc]:/")
open(session, "w").write(text)
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

# Answer choices and tiles (Rafael, 14 Dec 2026): never an edge comma or full stop, never a capital that only opens a sentence. A word
# keeps its capital when the course writes it with one inside a sentence (study/word-tiles.js namesIn).
def capitals_inside(texts):
    kept = set()
    for text in texts:
        words = text.split()
        for i, word in enumerate(words):
            plain = re.sub(r"^[^\w]+|[^\w'’]+$", "", word)
            opens = i == 0 or re.search(r"[.!?:][\"”»]?$", words[i - 1])
            if plain and not opens and plain != plain.lower() and plain[0].isupper():
                kept.add(plain.lower())
    return kept
KEEP = capitals_inside([i["text"] for i in pack["items"]]) | capitals_inside([i["means"] for i in pack["items"]]) | {"i", "i'm", "i'd", "i'll", "i've"}
shown_choices = []
def note_choices(page):
    for text in page.eval_on_selector_all("[data-part='activity'] [data-part='choice'], [data-part='activity'] [data-part='tile'], [data-part='activity'] [data-part='picture-choice-label']", "els => els.map(e => e.innerText.trim()).filter(Boolean)"):
        shown_choices.append(text)

def play_to_end(page, most=160):
    """Plays the open session to its end as a learner would, without knowing the answers."""
    for _ in range(most):
        note_choices(page)
        if page.locator("[data-part='session-summary']").count():
            return True
        bar = page.locator("[data-part='answer-bar']")
        got = page.get_by_role("button", name=re.compile(r"^Got it$"))
        dont = page.get_by_role("button", name=re.compile(r"I don.t know"))
        cont = bar.get_by_role("button", name=re.compile(r"^(Continue|See how it went)$"))
        if cont.count() and cont.first.is_visible():
            cont.first.click()
        elif got.count() and got.first.is_visible():
            got.first.click()
        elif dont.count() and dont.first.is_visible():
            dont.first.click()
        else:
            page.keyboard.press("1")
            page.wait_for_timeout(150)
            if not (cont.count() and cont.first.is_visible()):
                page.keyboard.press("Enter")
        page.wait_for_timeout(250)
    return page.locator("[data-part='session-summary']").count() > 0

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api/**", api)
        page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
        page.goto(f"{BASE}/app/#today", wait_until="networkidle")
        page.wait_for_timeout(5000)
        page.evaluate(f"location.hash = '#study/session/lesson/' + encodeURIComponent('it-a1/{first['id']}') + '?from=learn'")
        page.wait_for_timeout(2500)
        check(play_to_end(page), "Ciao!'s first session plays to its end")
        page.wait_for_timeout(600)
        end = page.locator("[data-part='session-summary']")
        text = end.inner_text() if end.count() else ""
        page.screenshot(path="/tmp/lesson-end-new.png", full_page=True)
        total = len([t for t in first.get("words", [])]) + len(first.get("phrases", []))
        check("Bravo!" in text, "the end says Bravo!")
        check(re.search(r"\d+ of \d+ met", text) is not None and page.locator(".lx-end-bar span").count() >= 8, f"it says how far the lesson is, with a bar of its things ({page.locator('.lx-end-bar span').count()})")
        check("new today" in text.lower() and page.locator(".lx-end-row .lx-tier-badge").count() >= 1, "the things met today, each with its tier badge")
        check(not re.search(r"\b\d+/\d+\b", text) and page.locator("[data-part='strength-meter']").count() == 0, "no tallies like 8/11 and no old strength bars")
        buttons = page.locator("[data-part='answer-bar'] [data-part='button']").all_inner_texts()
        check(any(b.startswith("Go on") or b == "Next lesson" for b in buttons) and "Practice" in buttons and "Back to the map" in buttons, f"Go on, Practice and Back to the map ({buttons})")

        # How a climb is drawn (this copy reports one on request).
        page.evaluate("localStorage.setItem('e2e.climb', '1')")
        page.get_by_role("button", name="Back to the map").click()
        page.wait_for_timeout(1500)
        page.evaluate(f"location.hash = '#study/session/lesson/' + encodeURIComponent('it-a1/{first['id']}') + '?from=learn&again=1'")
        page.wait_for_timeout(2500)
        play_to_end(page)
        page.wait_for_timeout(600)
        page.screenshot(path="/tmp/lesson-end-climbed.png", full_page=True)
        end = page.locator("[data-part='session-summary']")
        check(end.count() and "climbed a tier" in end.inner_text().lower() and page.locator(".lx-end-climb .lx-tier-badge").count() == 2, "a climb shows under Climbed a tier, with its tier before and after")
        labels = page.eval_on_selector_all(".lx-end-climb", "els => els.map((e) => e.getAttribute('aria-label'))")
        check(labels[:1] == ["From Bronze to Silver"], f"a screen reader hears the climb ({labels})")
        stats = page.locator(".lx-end-head .lx-end-note").inner_text()
        count = page.locator(".lx-session-count").first.inner_text() if page.locator(".lx-session-count").count() else ""
        asked = re.match(r"(\d+) questions", stats)
        total = re.search(r"/(\d+)", count)
        check(asked is not None and total is not None and asked.group(1) == total.group(1), f"the stats' questions are the counter's ({stats}; counter {count})")
        # Whole sentences (Which is right?'s choices) are written as sentences: a capital and their end mark.
        words_only = [t for t in shown_choices if not (" " in t and re.search(r"[.!?]$", t))]
        bad = sorted({t for t in words_only if re.search(r"^[.,;:!]|[.,;:!]$", t) or (t[:1].isupper() and re.sub(r"[^\w'’]+$", "", t.split()[0]).lower() not in KEEP)})
        check(len(words_only) > 20 and not bad, f"answer choices and tiles: no edge marks, no capital that only opens a sentence ({len(words_only)} seen; {bad[:6]})")
        # The climb card in a session (this copy reports a climb on the first answer when asked).
        page.evaluate("localStorage.removeItem('e2e.climb'); localStorage.setItem('e2e.climbstep', '1')")
        page.get_by_role("button", name="Back to the map").click()
        page.wait_for_timeout(1500)
        page.evaluate(f"location.hash = '#study/session/lesson/' + encodeURIComponent('it-a1/{first['id']}') + '?from=learn&climb=1'")
        page.wait_for_timeout(2500)
        card_seen = False
        for _ in range(12):
            got = page.get_by_role("button", name=re.compile(r"^Got it$"))
            dont = page.get_by_role("button", name=re.compile(r"I don.t know"))
            if got.count() and got.first.is_visible():
                got.first.click(); page.wait_for_timeout(300); continue
            if dont.count() and dont.first.is_visible():
                dont.first.click(); page.wait_for_timeout(500)
            else:
                page.keyboard.press("1"); page.wait_for_timeout(500)
            if page.locator(".lx-climb-card").count():
                card_seen = True
                break
            page.keyboard.press("Enter"); page.wait_for_timeout(300)
        page.screenshot(path="/tmp/lesson-end-climbcard.png")
        text = page.locator(".lx-climb-card").inner_text() if card_seen else ""
        check(card_seen and "climbed to Silver" in text and "1–3 days" in text and page.locator(".lx-climb-card .lx-tier-badge").count() == 2, f"an answer that lifts a word shows the climb card ({text!r})")
        cont = page.locator("[data-part='answer-bar']").get_by_role("button", name=re.compile(r"^Continue$"))
        if cont.count():
            cont.first.click()
        page.wait_for_timeout(400)
        check(page.locator(".lx-climb-card").count() == 0, "the card goes with the next step")
        page.evaluate("localStorage.removeItem('e2e.climbstep')")
        check(not errors, f"no errors on the page ({errors[:2]})")
        browser.close()
finally:
    server.terminate()
    shutil.rmtree(site, ignore_errors=True)
print("all passed" if not failures else f"{len(failures)} failed")
sys.exit(1 if failures else 0)

# A unit's stops other than its lessons (study/stop-page.js), with Italian's course in a phone-sized browser: Roma's story, line by line
# with each meaning a tap away, then its questions, answered, mark the stop done on the map's panel; the speed round says it needs known
# words first for a newcomer; the speaking task, written ("Can't speak now"), checks each part and, all there, is done; the unit test asks
# 15 things of the unit, typed from their meaning, and 13 right (here every answer right) makes Roma done; then Practice shows the
# treasure shelf. Saves /tmp/stops-*.png.
#   python3 tests/e2e/stops.py   (serves public/ and a library itself; exit 0 = pass)   PLANT=1: the story's questions never finish it (must fail)
import json, os, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8794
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
plan = json.load(open(os.path.join(ROOT, "library/courses/it.json")))
roma = plan["units"][0]["path"]
story = next(s for s in pack["stories"] if s["id"] == next(stop["story"] for stop in roma if "story" in stop).split("/")[1])
task = next(t for t in pack["tasks"] if t["id"] == next(stop["speaking"] for stop in roma if "speaking" in stop).split("/")[1])
site = tempfile.mkdtemp(prefix="stops-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
if os.environ.get("PLANT"):
    path = os.path.join(site, "js/study/stop-page.js")
    text = open(path).read().replace('finishStop(key, { activity: "story", score: right });', '')
    open(path, "w").write(text)
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        page = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block").new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api/**", api)
        page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
        page.goto(f"{BASE}/app/#today", wait_until="networkidle")
        page.wait_for_timeout(5000)
        # The story.
        page.evaluate("location.hash = '#study/stop/story/ciao'")
        page.wait_for_timeout(1500)
        check(page.locator(".lx-story-line").count() == len(story["lines"]), f"the story shows its {len(story['lines'])} lines")
        page.locator(".lx-story-show").first.click()
        check(page.locator(".lx-story-means").first.is_visible(), "a line's meaning shows on a tap")
        for q, question in enumerate(story["questions"]):
            page.locator(".lx-story-question").nth(q).locator("button").nth(question["answer"]).click()
        page.wait_for_timeout(300)
        check(page.locator(".lx-stop-score").count() == 1 and f"{len(story['questions'])} of {len(story['questions'])}" in page.locator(".lx-stop-score").inner_text(), "its questions answered: the score")
        page.screenshot(path="/tmp/stops-story.png", full_page=True)
        # The speed round, for a newcomer.
        page.evaluate("location.hash = '#study/stop/speed/ciao'")
        page.wait_for_timeout(1200)
        check("at least 4 words" in page.locator(".lx-stop-page").inner_text(), "the speed round asks for known words first, for a newcomer")
        # The speaking task, written.
        page.evaluate("location.hash = '#study/stop/speaking/ciao'")
        page.wait_for_timeout(1200)
        if page.locator(".lx-say-cant").count():
            page.click(".lx-say-cant")
        page.fill(".lx-say-field", task["parts"][0]["accept"][0])
        page.click(".lx-say-write [data-part='button']")
        states = page.eval_on_selector_all(".lx-say-parts li", "els => els.map((e) => e.dataset.state)")
        check(len(states) == len(task["parts"]) and states[0] == "said" and "missing" in states, f"written with parts missing: each part checked ({states})")
        page.fill(".lx-say-field", task["model"]["text"])
        page.click(".lx-say-write [data-part='button']")
        check("You said everything" in page.locator(".lx-say-result").inner_text(), "every part there: done, the model answer shown")
        page.screenshot(path="/tmp/stops-speaking.png", full_page=True)
        # The panel: story and speaking done.
        page.evaluate("location.hash = '#study'")
        page.wait_for_timeout(1500)
        page.click(".lx-learn-here [data-part='button']")
        page.wait_for_timeout(600)
        done = page.eval_on_selector_all(".lx-unit-panel .lx-stop", "els => els.map((e) => e.dataset.kind + ':' + (e.querySelector('[data-state]')?.dataset.state))")
        check("story:done" in done and "speaking:done" in done, f"Roma's panel: the story and the speaking task done ({done})")
        page.keyboard.press("Escape")
        # The unit test, every answer right.
        answers = page.evaluate("""async () => {
          const { courseNow } = await import('/js/study/course-now.js');
          const { unitEntries } = await import('/js/study/stop-page.js');
          return unitEntries(courseNow().course.plan, 'ciao').map((e) => [e.means, e.text]);
        }""")
        page.evaluate("location.hash = '#study/stop/test/ciao'")
        page.wait_for_timeout(1200)
        page.click(".lx-test [data-part='button']")
        asked = 0
        for _ in range(20):
            if not page.locator(".lx-test-field").count():
                break
            means = page.locator(".lx-test-means").inner_text()
            page.fill(".lx-test-field", next((text for m, text in answers if m == means), "?"))
            page.keyboard.press("Enter")
            asked += 1
        check(asked == 15, f"the unit test asks 15 ({asked})")
        text = page.locator(".lx-test").inner_text()
        dupes = sorted({m for m, _ in answers if [n for n, _ in answers].count(m) > 1})
        check("15 of 15" in text and "Passed" in text, f"every answer right: passed, with the can-do ({text[:80]!r}; meanings shared: {dupes})")
        page.screenshot(path="/tmp/stops-test.png", full_page=True)
        page.evaluate("location.hash = '#study'")
        page.wait_for_timeout(1500)
        state = page.get_attribute(".lx-map-unit[data-unit='ciao']", "data-state")
        check(state == "done", f"passed, Roma is done on the map ({state})")
        # The Practice tab: the treasure shelf (words in each tier) now that words have tiers.
        page.evaluate("location.hash = '#today'")
        page.wait_for_timeout(2000)
        check(page.locator(".lx-shelf").count() == 1 and page.locator(".lx-shelf-tier").count() == 8, "Practice shows the treasure shelf, a tier for each of the 8")
        page.screenshot(path="/tmp/stops-practice.png", full_page=True)
        check(not errors, f"no errors on the page ({errors})")
        browser.close()
finally:
    server.kill()
    shutil.rmtree(site, ignore_errors=True)
print("all passed" if not failures else f"{len(failures)} failed")
sys.exit(1 if failures else 0)

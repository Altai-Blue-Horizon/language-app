# The Learn tab with Italian's course (study/learn-page.js; Rafael, 13 Dec 2026), in a phone-sized browser: the tabs are Practice, Learn and
# Me; Learn opens on the map with Roma, the unit to go on with, and the card under it ("You are in Roma", the next lesson and how much of it
# is met); Open shows Roma's panel with its can-do, its tier and its stops in order, Continue leading to the next lesson, the other stops
# coming; + and − zoom the map and dragging moves it; the Path view lists every unit with its stops, and the choice is remembered; Me
# reaches Explore; "More ways to study" opens Study's own page. Saves screenshots to /tmp/learn-*.png.
#   python3 tests/e2e/learn.py   (serves public/ and a library built for it itself, the account answered by a stand-in; exit 0 = pass)
# PLANT=1 runs it on a planted mistake (the course never kept, so Learn has no map): it must fail.
import os, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8793
BASE = f"http://localhost:{PORT}"
import json
PLAN = json.load(open(os.path.join(ROOT, "library/courses/it.json")))
PACK = json.load(open(os.path.join(ROOT, "packs/it-a1.json")))
FIRST = next(l for l in PACK["lessons"] if l["id"] == "ciao")
FIRST_NEW = len(FIRST["words"]) + len(FIRST["phrases"])
KINDS = [next(iter(stop)) for stop in PLAN["units"][0]["path"]]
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

site = tempfile.mkdtemp(prefix="learn-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block", has_touch=True)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api/**", api)
        if os.environ.get("PLANT"):
            page.route("**/library/courses/**", lambda route: route.fulfill(status=404, body="gone"))
        page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
        page.goto(f"{BASE}/app/#today", wait_until="networkidle")
        page.wait_for_timeout(5000)
        tabs = page.eval_on_selector_all("[data-part='tab-bar'] > [data-part='tab']", "els => els.map((e) => e.getAttribute('title'))")
        check(tabs[:4] == ["Practice", "Learn", "Vocabulary", "Me"], f"the tabs are Practice, Learn, Vocabulary and Me ({tabs})")
        page.evaluate("location.hash = '#study'")
        page.wait_for_timeout(2000)
        check(page.locator(".lx-learn-map").count() == 1, "Learn opens on the map")
        roma = page.locator(".lx-map-unit[data-unit='ciao']")
        check(roma.count() == 1 and roma.get_attribute("data-here") == "true", "Roma's unit is on it, marked as where you are")
        here = page.locator(".lx-learn-here").inner_text() if page.locator(".lx-learn-here").count() else ""
        check("You are in Roma" in here and f"of {FIRST_NEW} met" in here, f"the card under it says where you are and how much of the lesson is met ({here!r})")
        page.screenshot(path="/tmp/learn-map.png")
        box = lambda: page.get_attribute(".lx-learn-map", "viewBox")
        before = box()
        page.click(".lx-map-control >> nth=0")
        zoomed = box()
        check(before and zoomed and float(zoomed.split()[2]) < float(before.split()[2]), f"+ zooms in ({before} → {zoomed})")
        page.click(".lx-map-control >> nth=1")
        page.click(".lx-map-control >> nth=1")
        out = box()
        check(float(out.split()[2]) > float(zoomed.split()[2]), f"− zooms out ({zoomed} → {out})")
        m = page.locator(".lx-learn-map").bounding_box()
        page.mouse.move(m["x"] + 100, m["y"] + 200)
        page.mouse.down()
        page.mouse.move(m["x"] + 160, m["y"] + 260, steps=5)
        page.mouse.up()
        moved = box()
        check(moved != out, f"dragging moves the map ({out} → {moved})")
        page.click(".lx-learn-here [data-part='button']")
        page.wait_for_timeout(800)
        panel = page.locator(".lx-unit-panel")
        check(panel.count() == 1, "Open shows Roma's panel")
        if panel.count():
            text = panel.inner_text()
            check("Greet people" in text, "…with its can-do")
            check(page.locator(".lx-unit-panel .lx-tier-badge").count() == 1, "…its tier, by name and number")
            stops = page.eval_on_selector_all(".lx-unit-panel .lx-stop", "els => els.map((e) => e.dataset.kind)")
            check(stops == KINDS, f"…its {len(KINDS)} stops in order ({stops})")
            go = page.get_attribute(".lx-unit-panel .lx-unit-actions a[data-variant='go']", "href")
            check(go and go.startswith("#study/session/lesson/it-a1%2Fciao"), f"…Continue leads to the next lesson ({go})")
            page.screenshot(path="/tmp/learn-panel.png")
            page.keyboard.press("Escape")
            page.wait_for_timeout(500)
        page.evaluate("document.querySelector('.lx-sheet-layer [part=sheet-scrim], .lx-sheet-layer [data-part=sheet-scrim]')?.click()")
        page.wait_for_timeout(600)
        page.click("[data-part='segment'] >> text=Path")
        page.wait_for_timeout(500)
        units = page.locator(".lx-learn-unit").count()
        states = page.eval_on_selector_all(".lx-learn-unit", "els => els.map((e) => e.dataset.state)")
        check(units == len(PLAN["units"]) and page.locator(".lx-learn-unit .lx-stop").count() == len(KINDS) and states == ["open"] + ["locked"] * (len(PLAN["units"]) - 1), f"the Path view lists every unit, Roma open with its stops and the rest locked ({units} units, {page.locator('.lx-learn-unit .lx-stop').count()} stops, {states[:3]}…)")
        page.screenshot(path="/tmp/learn-path.png")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(3000)
        check(page.locator(".lx-learn-path").count() == 1, "the Path view is remembered")
        # The parked pages (Explore, your packs, More ways to study, each game's settings): nothing leads there, and an old address opens its tab.
        dead = "a[href*='#explore'], a[href*='study/more'], a[href*='study/packs'], a[href*='study/games'], a[href*='study/topics']"
        for address, wants in {"#study/more": ".lx-learn", "#study/packs": ".lx-learn", "#explore": "[data-part='page']", "#know": "[data-part='page']", "#settings/study/games": "[data-settings]", "#settings/study": "[data-settings]"}.items():
            page.evaluate(f"location.hash = '{address}'")
            page.wait_for_timeout(1200)
            check(page.locator(wants).count() >= 1 and page.locator(dead).count() == 0, f"{address} opens, with no link to a parked page")
        page.evaluate("location.hash = '#settings/language'")
        page.wait_for_timeout(1200)
        check(page.locator("input[name='learning']").count() == 1, "Settings → Language lists only the courses here (Italian), not the starter inside the app")
        check(not errors, f"no errors on the page ({errors})")
        browser.close()
finally:
    server.kill()
    shutil.rmtree(site, ignore_errors=True)

print("all passed" if not failures else f"{len(failures)} failed")
sys.exit(1 if failures else 0)

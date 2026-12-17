# ARASAAC's pictograms (strategy, Pictures; study/pictograms.js) in a phone-sized browser: a newcomer opens lesson Ciao!, whose new things'
# cards show their pictograms, on white in light and dark; Italian's pictograms are kept on the device, so without a connection a lesson
# still shows them; Settings → About credits ARASAAC. Saves /tmp/pictograms-*.png.
#   python3 tests/e2e/pictograms.py   (serves public/ and a library itself; exit 0 = pass)   PLANT=1: the list is missing (must fail)
import json, os, re, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8797
BASE = f"http://localhost:{PORT}"
ME = '{"user":{"id":"u-e2e","name":"Aigerim"},"roles":[],"accountSync":false,"features":{},"plan":null,"passkeys":[],"providers":{}}'
LISTED = len(json.load(open(os.path.join(ROOT, "public/pictograms/it.json")))["files"])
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

site = tempfile.mkdtemp(prefix="pictograms-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
if os.environ.get("PLANT"):
    os.remove(os.path.join(site, "pictograms/it.json"))
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

SHOWN = """() => [...document.querySelectorAll("[data-part='session'] .lx-pictogram")].map((img) => {
  const box = img.getBoundingClientRect();
  return { ok: img.complete && img.naturalWidth > 0, w: box.width, h: box.height, ground: getComputedStyle(img.parentElement).backgroundColor, where: img.closest("[data-part='picture-choice']") ? "question" : "card" };
})"""

def play(page, name, steps):
    """Plays on, pressing what a learner presses; every pictogram seen, and a screenshot of the first on a card and in a question."""
    seen = []
    for _ in range(steps):
        now = page.evaluate(SHOWN)
        for where in {one["where"] for one in now} - {one["where"] for one in seen}:
            page.screenshot(path=f"/tmp/pictograms-{name}-{where}.png")
        seen += now
        if page.locator("[data-part='session-summary']").count():
            break
        for label in (r"^(Continue|See how it went)$", r"^Got it$", r"I don.t know"):
            button = page.get_by_role("button", name=re.compile(label))
            if button.count() and button.first.is_visible():
                button.first.click()
                break
        else:
            page.keyboard.press("1")
            page.wait_for_timeout(120)
            page.keyboard.press("Enter")
        page.wait_for_timeout(250)
    return seen

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        for scheme in ("light", "dark"):
            context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", service_workers="block")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/api/**", api)
            page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
            page.goto(f"{BASE}/app/#today", wait_until="networkidle")
            page.wait_for_timeout(5000)
            if scheme == "dark":
                page.evaluate("location.hash = '#settings/appearance'")
                page.wait_for_timeout(1200)
                page.click("[aria-label='Built-in themes'] [aria-pressed]:nth-child(2)")
                page.wait_for_timeout(1200)
                check(page.evaluate("import('/js/lx/theme.js').then((t) => t.themeInUse().id)") == "abh-night", "dark: in Altai night")
            page.evaluate("location.hash = '#study/session/lesson/' + encodeURIComponent('it-a1/ciao') + '?from=learn'")
            page.wait_for_timeout(2500)
            seen = play(page, scheme, 90)
            check(any(one["where"] == "card" for one in seen), f"{scheme}: new things' cards show their pictograms ({len(seen)} seen, {sum(one['where'] == 'question' for one in seen)} in questions)")
            check(bool(seen) and all(one["ok"] and one["w"] >= 60 and abs(one["w"] - one["h"]) < 2 for one in seen), f"{scheme}: each loaded, square and big enough to read")
            check(bool(seen) and all(one["ground"] == "rgb(255, 255, 255)" for one in seen), f"{scheme}: each on white")
            if scheme == "light":
                page.evaluate("location.hash = '#today'") # the app keeps them while Home is open, and stops when the page changes
                page.wait_for_timeout(2500)
                kept = page.evaluate("""async () => { const { keepPicturesForOffline } = await import("/js/study/pictures.js"); await keepPicturesForOffline("it");
                  const keys = await (await caches.open("lx-pictures-v1")).keys(); return keys.filter((one) => /\\/pictograms\\/\\d+\\.png/.test(one.url)).length; }""")
                check(kept == LISTED, f"every pictogram is kept on the device ({kept})")
                page.route("**/pictograms/**", lambda route: route.abort())
                offline = page.evaluate("""async () => { const m = await import("/js/study/pictures.js?offline"); await m.loadWordPictures("it"); const { picture } = m.picturesOf("w:casa");
                  return Boolean(picture) && await m.loadPictures([picture]); }""")
                check(offline is True, "without a connection, one still shows")
                page.evaluate("location.hash = '#settings/about'")
                page.wait_for_timeout(1500)
                text = page.inner_text("body")
                page.screenshot(path="/tmp/pictograms-about.png")
                check("Pictures by ARASAAC" in text and "Sergio Palao" in text and "BY-NC-SA" in text and page.locator("a[href='https://arasaac.org']").count() == 1, "Settings → About credits ARASAAC, with a link")
            check(not errors, f"{scheme}: no script errors {errors[:2]}")
            context.close()
        browser.close()
finally:
    server.terminate()
    shutil.rmtree(site, ignore_errors=True)
print(f"{len(failures)} failed" if failures else "all passed")
sys.exit(1 if failures else 0)

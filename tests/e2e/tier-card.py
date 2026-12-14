# The tier card and the ladder (know/tier-card.js; strategy, Practice and timing; canvas "First Practice · the tier card", Rafael 14 Dec
# 2026), in a phone-sized browser with Italian's course: a learner with no tiers sees no card; once a word has a tier, the Practice tab shows
# the card ("Your words collect treasures", 8 badges, three rules); Got it closes it and it never comes back, also after a reload (a row in
# the evidence); a second learner's See all 8 tiers opens the ladder: 8 rows, Diamond first, each with its time span and how many words.
# Saves /tmp/tier-card-*.png.
#   python3 tests/e2e/tier-card.py   (serves public/ and a library itself; exit 0 = pass)   PLANT=1: the Practice tab never shows it (must fail)
import json, os, re, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8796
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
site = tempfile.mkdtemp(prefix="tier-card-")
shutil.copytree(os.path.join(ROOT, "public"), site, dirs_exist_ok=True)
if os.environ.get("PLANT"):
    path = os.path.join(site, "js/know/today.js")
    text = open(path).read().replace("maybeTierCard(tierCounts(undefined, now()));", "")
    open(path, "w").write(text)
subprocess.run(["node", os.path.join(ROOT, "scripts/build-library.mjs"), os.path.join(site, "library")], check=True, stdout=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

SEED = """async () => {
  const { record, clearProgress } = await import('/js/study/progress.js');
  await clearProgress();
  const now = Date.now();
  record([{ concept: 'c:ciao', at: now - 60000, outcome: 'right', test: 'recall', skill: 'say', activity: 'type-word', lang: 'it' }, { concept: 'c:ciao', at: now - 60000, outcome: 'right', test: 'pick', skill: 'read', activity: 'word', lang: 'it' }]);
}"""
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
        card = page.locator(".lx-tiercard")
        check(card.count() == 0, "a learner with no tiers sees no tier card")
        page.evaluate(SEED)
        page.evaluate("location.hash = '#study'"); page.wait_for_timeout(800)
        page.evaluate("location.hash = '#today'"); page.wait_for_timeout(2000)
        page.screenshot(path="/tmp/tier-card-open.png")
        visible = card.count() == 1 and card.is_visible()
        check(visible and "Your words collect treasures" in card.inner_text(), "once a word has a tier, Practice shows the tier card")
        check(page.locator(".lx-tiercard-climb .lx-tier-badge").count() == 8 and page.locator(".lx-tiercard-rules li").count() == 3, "with the 8 badges climbing and three rules")
        if visible:
            page.get_by_role("button", name="Got it").click()
            page.wait_for_timeout(800)
        page.reload(wait_until="networkidle"); page.wait_for_timeout(4000)
        check(page.locator(".lx-tiercard").count() == 0, "Got it: it never comes back, also after a reload")
        # Another learner: See all 8 tiers opens the ladder.
        page.evaluate(SEED)
        page.reload(wait_until="networkidle"); page.wait_for_timeout(4000)
        if page.locator(".lx-tiercard").count():
            page.get_by_role("button", name="See all 8 tiers").click()
            page.wait_for_timeout(1000)
        page.screenshot(path="/tmp/tier-card-ladder.png")
        rows = page.locator(".lx-ladder-row")
        names = [rows.nth(i).locator("strong").inner_text() for i in range(rows.count())]
        check(rows.count() == 8 and names[:1] == ["Diamond"] and names[-1:] == ["Bronze"], f"See all 8 tiers opens the ladder, Diamond first ({names})")
        check(rows.count() == 8 and "a year or more" in rows.nth(0).inner_text() and "1 word" in rows.nth(7).inner_text() + rows.nth(6).inner_text(), "each tier with its time span and how many words")
        check(not errors, f"no errors on the page ({errors[:2]})")
        browser.close()
finally:
    server.terminate()
    shutil.rmtree(site, ignore_errors=True)
print("all passed" if not failures else f"{len(failures)} failed")
sys.exit(1 if failures else 0)

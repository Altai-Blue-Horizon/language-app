# Settings → Appearance as Rafael decided it on 7 Dec 2026, in a phone-sized browser: a new device starts in the NGO's theme (Blue Horizon)
# from its first paint (theme-boot.js, before the app's modules run); Appearance offers the NGO's two themes first, then the built-in ones;
# the free look editor is gone (no Make it yours, and its old addresses open Appearance); picking Altai night works and stays after a
# reload. Saves light and dark screenshots to /tmp/appearance-*.png for a look.
#   python3 tests/e2e/appearance.py   (serves public/ itself, the account answered by a stand-in; exit 0 = pass)
# Needs Python's Playwright and a Chrome (CHROME, default /usr/bin/google-chrome).
# PLANT=1 runs it on a planted mistake (theme-boot.js without its default): it must fail.
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8791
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

server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", os.path.join(ROOT, "public")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce", color_scheme="dark", service_workers="block")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/api/**", api)
        if os.environ.get("PLANT"):
            boot = open(os.path.join(ROOT, "public/js/lx/theme-boot.js")).read().replace("saved = { version: 1, theme:", "void { version: 1, theme:")
            page.route("**/js/lx/theme-boot.js*", lambda route: route.fulfill(content_type="text/javascript", body=boot))
        page.add_init_script("localStorage.setItem('lx.welcome.v1', '1'); localStorage.setItem('lx.learning.v1', JSON.stringify({lang:'it',from:'en'}));")
        # The first paint: what theme-boot.js put on before any module ran (read as the document is parsed).
        page.add_init_script("document.addEventListener('readystatechange', () => { if (document.readyState === 'interactive' && !window.__firstPaint) window.__firstPaint = { ready: document.documentElement.getAttribute('data-ready'), theme: document.documentElement.getAttribute('data-theme'), canvas: getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim() }; });")
        page.goto(f"{BASE}/app/#today", wait_until="networkidle")
        page.wait_for_timeout(1500)
        first = page.evaluate("window.__firstPaint")
        check(first and first["ready"] == "abh" and first["theme"] == "paper" and first["canvas"] == "#ffffff", f"a new device's first paint is Blue Horizon ({first})")
        now = page.evaluate("import('/js/lx/theme.js').then((t) => t.themeInUse())")
        check(now["id"] == "abh", f"the app starts in Blue Horizon ({now})")

        page.evaluate("location.hash = '#settings/appearance'")
        page.wait_for_timeout(1200)
        names = page.eval_on_selector_all("[aria-label='Built-in themes'] [aria-pressed]", "els => els.map((e) => e.innerText.trim().split('\\n').pop())")
        check(names[:2] == ["Blue Horizon", "Altai night"], f"Appearance offers the NGO's themes first ({names[:4]})")
        check(page.get_attribute("[aria-label='Built-in themes'] [aria-pressed]:first-child", "aria-pressed") == "true", "Blue Horizon shows as the one in use")
        rows = page.eval_on_selector_all("[data-part='page'] a[href^='#settings/appearance/']", "els => els.map((e) => e.getAttribute('href'))")
        check("#settings/appearance/edit" not in rows and "#settings/appearance/layout" in rows, f"no Make it yours; Layout stays ({rows})")
        page.screenshot(path="/tmp/appearance-light.png")

        for old in ["edit", "colors", "css", "images", "themes", "share"]:
            page.evaluate(f"location.hash = '#settings/appearance/{old}'")
            page.wait_for_timeout(500)
            title = page.inner_text("[data-part='page-title']")
            check(title == "Appearance" and page.evaluate("location.hash") == "#settings/appearance", f"the editor's old address #settings/appearance/{old} opens Appearance ({title}, {page.evaluate('location.hash')})")

        page.click("[aria-label='Built-in themes'] [aria-pressed]:nth-child(2)")
        page.wait_for_timeout(1200)
        check(page.evaluate("import('/js/lx/theme.js').then((t) => t.themeInUse().id)") == "abh-night", "picking Altai night uses it")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(1200)
        check(page.evaluate("document.documentElement.getAttribute('data-ready')") == "abh-night", "and it stays after a reload, from the first paint")
        page.screenshot(path="/tmp/appearance-dark.png")
        check(not errors, f"no errors on the page ({errors[:3]})")
        browser.close()
finally:
    server.terminate()

print("\nall passed" if not failures else f"\n{len(failures)} failed")
sys.exit(1 if failures else 0)

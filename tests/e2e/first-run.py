# A newcomer's first run, in a phone-sized browser: signed in with nothing learned yet, the app asks what to learn and offers exactly the
# languages of our course list (library/ours.json: Italian and Kazakh), never another (10 Dec 2026: Dutch, the app's default before a pick,
# showed too). No character is drawn anywhere on the way (the drop is off: Rafael, 10 Dec 2026).
#   scripts/wp-local.sh serve 8090 &   then   python3 tests/e2e/first-run.py [base]   (exit 0 = pass)
import json, os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090"
NICK, PASSWORD = "e2e-newcomer", "a first run, nothing yet"
OURS = json.load(open(os.path.join(ROOT, "library/ours.json")))["languages"]

with open("/tmp/abhl-e2e-newcomer.php", "w") as f:
    f.write(f"""<?php
require getenv('WP_LOCAL_WP') . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/user.php';
if ($u = get_user_by('login', '{NICK}')) wp_delete_user($u->ID);
wp_insert_user(['user_login' => '{NICK}', 'user_pass' => '{PASSWORD}', 'user_email' => 'newcomer@example.org', 'role' => ABHL_ROLE]);
// The sign-in limits counted by earlier runs on this computer (a run signs in each time), forgotten: only this local WordPress's.
global $wpdb;
$wpdb->query("DELETE FROM {{$wpdb->options}} WHERE option_name LIKE '\\_transient\\_%abhl\\_lim\\_%'");
""")
subprocess.run([os.path.join(ROOT, "scripts/wp-local.sh"), "php", "/tmp/abhl-e2e-newcomer.php"], check=True)

failures = []
def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        failures.append(what)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
    page = browser.new_context(viewport={"width": 390, "height": 844}).new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"{BASE}/login?next=%2Fapp%2F")
    page.fill("#signin-login", NICK)
    page.fill("#signin-password", PASSWORD)
    with page.expect_navigation():
        page.click("#signin-submit")
    # The list holds every language, the ones not offered hidden; wait for an offered one (the first may be hidden).
    page.wait_for_selector(f"[data-language='{sorted(OURS)[0]}']", timeout=20000)
    page.wait_for_timeout(2500)
    shown = page.evaluate("[...document.querySelectorAll('[data-language]')].filter((b) => b.offsetParent).map((b) => b.dataset.language).sort()")
    check(shown == sorted(OURS), f"the first run offers exactly our languages ({shown})")
    drawn = page.evaluate("[...document.querySelectorAll('[data-part=\"character\"]')].filter((c) => c.offsetParent || c.querySelector('svg')).length")
    check(drawn == 0, f"no character drawn ({drawn})")
    page.click("[data-language='it']")
    page.wait_for_timeout(2000)
    # "Do you know some already?" comes only for a full course (a placement needs a path to place you on); our Italian is one unit yet.
    new = page.get_by_text("No, I'm new to it")
    if new.count():
        new.click()
    page.wait_for_timeout(4000)
    check("#today" in page.url or page.locator("[data-part='page']").count() > 0, f"then Home ({page.url})")
    drawn = page.evaluate("[...document.querySelectorAll('[data-part=\"character\"]')].filter((c) => c.offsetParent || c.querySelector('svg')).length")
    check(drawn == 0, f"on Home, still no character drawn ({drawn})")
    check(not errors, f"no errors on the page ({errors[:3]})")
    browser.close()

print("\n" + ("all passed" if not failures else f"{len(failures)} failed"))
sys.exit(1 if failures else 0)

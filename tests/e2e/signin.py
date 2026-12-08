# The sign-in page (public/login/index.html, public/js/signin.js) in a phone-sized browser, against our server (the abh-learn plugin in
# the local WordPress of scripts/wp-local.sh): an empty field, a wrong password, Show and Hide, signing in on to ?next=, another site's
# address in ?next= refused, the notices after signing out and deleting, and no errors on the page. Saves light and dark screenshots to
# /tmp/signin-*.png for a look.
#   scripts/wp-local.sh serve 8090 &   then   python3 tests/e2e/signin.py [base]   (exit 0 = pass)
# Needs Python's Playwright and a Chrome (CHROME, default /usr/bin/google-chrome).
# PLANT=1 runs it against a page with a planted mistake (the Show button left doing nothing): it must fail.
import os, subprocess, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NICK, PASSWORD = "e2e-signin", "a password, typed on a phone"

php = f"""<?php
require getenv('WP_LOCAL_WP') . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/user.php';
if ($u = get_user_by('login', '{NICK}')) wp_delete_user($u->ID);
foreach (['login-ip:127.0.0.1', 'login-ip:::1', 'login-account:{NICK}'] as $k) delete_transient('abhl_lim_' . md5($k));
wp_insert_user(['user_login' => '{NICK}', 'user_pass' => '{PASSWORD}', 'user_email' => 'e2e-signin@example.org', 'role' => ABHL_ROLE]);
echo "made\\n";
"""
with open("/tmp/abhl-e2e-signin.php", "w") as f:
    f.write(php)
subprocess.run([os.path.join(ROOT, "scripts/wp-local.sh"), "php", "/tmp/abhl-e2e-signin.php"], check=True)

failures = []
def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        failures.append(what)

def fresh(browser, scheme="light"):
    context = browser.new_context(viewport={"width": 390, "height": 844}, color_scheme=scheme)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    if os.environ.get("PLANT"):
        page.route("**/js/signin.js", lambda route: route.fulfill(content_type="text/javascript", body=open(os.path.join(ROOT, "public/js/signin.js")).read().replace('showButton.addEventListener("click"', 'showButton.addEventListener("planted"').replace('from "./', 'from "/js/')))
    return context, page, errors

error_text = lambda page: page.locator("#signin-error").inner_text() if page.locator("#signin-error").is_visible() else ""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
    context, page, errors = fresh(browser)

    # Signed out, the app's /login?next=… (shell/api.js) reaches the page with its next kept.
    page.goto(f"{BASE}/login?next=%2Fapp%2F%23settings")
    check(page.url.startswith(f"{BASE}/login/?next="), f"/login opens the page and keeps ?next= ({page.url})")
    check(page.locator("h1").inner_text() == "Sign in", "the heading says Sign in")
    check(not page.locator("#signin-notice").is_visible(), "no notice when nothing happened before")
    if not os.environ.get("PLANT"): page.screenshot(path="/tmp/signin-light.png")

    page.click("#signin-submit")
    check(error_text(page) == "Write your nickname or email, and your password.", f"empty fields: asks for both ({error_text(page)!r})")

    page.fill("#signin-login", NICK)
    page.fill("#signin-password", "not the password")
    page.click("#signin-show")
    check(page.get_attribute("#signin-password", "type") == "text" and page.inner_text("#signin-show") == "Hide", "Show shows the password, and the button says Hide")
    page.click("#signin-show")
    check(page.get_attribute("#signin-password", "type") == "password" and page.inner_text("#signin-show") == "Show", "Hide puts the dots back")
    page.click("#signin-submit")
    page.wait_for_selector("#signin-error:not([hidden])")
    page.wait_for_function("!document.getElementById('signin-submit').disabled")
    check(error_text(page) == "That nickname or email and password don’t match an account.", f"a wrong password: the one answer that names nothing ({error_text(page)!r})")
    check(page.url.startswith(f"{BASE}/login/"), "a wrong password stays on the page")

    page.fill("#signin-password", PASSWORD)
    with page.expect_navigation():
        page.click("#signin-submit")
    page.wait_for_load_state()
    check(page.url == f"{BASE}/app/#settings", f"signed in, on to ?next= ({page.url})")
    me = page.evaluate("async () => (await fetch('/api/me')).json()")
    check(me.get("user", {}).get("name") == NICK, f"the server knows who's signed in ({me.get('user')})")
    page.evaluate("async () => fetch('/api/auth/logout', { method: 'POST' })")
    check(not errors, f"no errors on the page ({errors[:3]})")
    context.close()

    # Another site's address in ?next= is never followed: on to the app.
    context, page, errors = fresh(browser)
    page.goto(f"{BASE}/login/?next=%2F%2Fevil.example%2F")
    page.fill("#signin-login", NICK)
    page.fill("#signin-password", PASSWORD)
    with page.expect_navigation():
        page.click("#signin-submit")
    check(page.url.startswith(f"{BASE}/app/"), f"?next= to another site: on to the app instead ({page.url})")
    page.evaluate("async () => fetch('/api/auth/logout', { method: 'POST' })")
    context.close()

    # The notices after signing out and deleting (shell/settings.js), in dark too.
    context, page, errors = fresh(browser, "dark")
    for query, words in [("signedout=1", "You've signed out."), ("deleted=1", "Your account has been deleted.")]:
        page.goto(f"{BASE}/login/?{query}")
        page.wait_for_selector("#signin-notice:not([hidden])")
        check(page.locator("#signin-notice").inner_text() == words, f"?{query}: “{words}”")
    page.fill("#signin-login", "aigerim")
    page.fill("#signin-password", "secretpass")
    page.click("#signin-show")
    if not os.environ.get("PLANT"): page.screenshot(path="/tmp/signin-dark.png")
    check(not errors, f"no errors on the page ({errors[:3]})")
    context.close()
    browser.close()

print("\nall passed" if not failures else f"\n{len(failures)} failed")
sys.exit(1 if failures else 0)

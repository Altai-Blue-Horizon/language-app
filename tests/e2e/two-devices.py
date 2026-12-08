# Phase 0's own check, on this computer: a learner signs in on two devices (two browsers that share nothing), answers on the first, and
# finds the answer on the second, through our server (the abh-learn plugin in the local WordPress of scripts/wp-local.sh).
#   scripts/wp-local.sh serve 8090 &   then   python3 tests/e2e/two-devices.py [base]   (exit 0 = pass)
# Needs Python's Playwright and a Chrome (CHROME, default /usr/bin/google-chrome). Signs in on the sign-in page (public/login/), as a
# learner does.
import os, subprocess, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8090"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NICK, PASSWORD = "e2e-learner", "two devices, one account"

# A learner of its own, made fresh (anything it kept before goes with it).
php = f"""<?php
require getenv('WP_LOCAL_WP') . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/user.php';
if ($u = get_user_by('login', '{NICK}')) wp_delete_user($u->ID);
wp_insert_user(['user_login' => '{NICK}', 'user_pass' => '{PASSWORD}', 'user_email' => 'e2e@example.org', 'role' => ABHL_ROLE]);
echo "made\\n";
"""
with open("/tmp/abhl-e2e-user.php", "w") as f:
    f.write(php)
subprocess.run([os.path.join(ROOT, "scripts/wp-local.sh"), "php", "/tmp/abhl-e2e-user.php"], check=True)

failures = []
def check(ok, what):
    print(("ok    " if ok else "FAIL  ") + what)
    if not ok:
        failures.append(what)

def device(browser, name):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"{BASE}/login?next=%2Fapp%2F%23today")
    page.fill("#signin-login", NICK)
    page.fill("#signin-password", PASSWORD)
    with page.expect_navigation():
        page.click("#signin-submit")
    check(page.url == f"{BASE}/app/#today", f"{name}: signs in on the sign-in page ({page.url})")
    page.wait_for_function("document.querySelector('[data-part=\"tab-bar\"], nav') !== null", timeout=20000)
    return context, page, errors

SYNC = """async () => {
  const sync = await import('/js/sync.js');
  for (let i = 0; i < 40 && !sync.syncStatus().started; i++) await new Promise((r) => setTimeout(r, 250));
  await sync.syncNow();
  return sync.syncStatus();
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
    a, page_a, errors_a = device(browser, "phone")
    me = page_a.evaluate("async () => (await fetch('/api/me')).json()")
    check(me.get("user", {}).get("name") == NICK, f"phone: the app knows who's signed in ({me.get('user')})")
    marker = page_a.evaluate("""async () => {
      const progress = await import('/js/study/progress.js');
      const [row] = progress.record([{ concept: 'w:e2e-marker', grade: 3, lang: 'it' }]);
      return row.uid;
    }""")
    relay = []
    page_a.on("request", lambda r: relay.append(r.url) if "/api/packs/" in r.url else None)
    # A pack of the learner's own, made and then edited on the phone (study/pack-changes.js): no relay, the account's copy carries it.
    edited = page_a.evaluate("""async () => {
      const packs = await import('/js/study/packs.js');
      const changes = await import('/js/study/pack-changes.js');
      const [pack] = (await import('/js/packs/index.js')).BUILT_IN;
      const own = { ...pack, id: 'e2e-own', name: 'My own pack' };
      const made = await packs.savePack(own, { by: 'You' });
      if (!made.ok) return { error: JSON.stringify(made.errors) };
      const first = own.items[0];
      const edit = await changes.changePack('e2e-own', { kind: 'update', items: [{ ...first, means: 'Edited on the phone' }] }, 'changed a sentence');
      return edit.ok ? { ok: true } : { error: JSON.stringify(edit.errors) };
    }""")
    check(edited.get("ok"), f"phone: makes its own pack and edits it, signed in ({edited.get('error') or 'saved'})")
    status_a = page_a.evaluate(SYNC)
    check(not status_a.get("error"), f"phone: syncs with the account ({status_a.get('error') or 'no error'})")
    files = a.request.get(f"{BASE}/api/account/sync").json()["files"]
    check(any(f["name"].startswith("lexicommons-progress") for f in files), f"the server keeps the phone's progress ({len(files)} files)")

    b, page_b, errors_b = device(browser, "tablet")
    page_b.evaluate(SYNC)
    found = page_b.evaluate(f"""async () => {{
      const progress = await import('/js/study/progress.js');
      return progress.allEvidence().some((row) => row.uid === {marker!r});
    }}""")
    check(found, "tablet: the phone's answer is here")
    means = page_b.evaluate("async () => (await import('/js/study/packs.js')).yourPack('e2e-own')?.pack.items[0].means ?? null")
    check(means == "Edited on the phone", f"tablet: the phone's own pack is here, with its edit ({means})")
    check(not relay, f"nothing went to the pack relay ({relay[:2]})")
    check(not errors_a and not errors_b, f"no errors on either page ({(errors_a + errors_b)[:3]})")
    browser.close()

print("\nall passed" if not failures else f"\n{len(failures)} failed")
sys.exit(1 if failures else 0)

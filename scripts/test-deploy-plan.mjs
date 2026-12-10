// What a deploy uploads and removes (scripts/deploy-plan.mjs): the first deploy uploads everything; a later one only
// what changed or is new, removes what the app no longer has, and always uploads the service worker and the pages that
// load it last, so a phone that updates finds every file it needs already there. The app's real files: no dot files,
// paths with "/".
//   node scripts/test-deploy-plan.mjs   (exit 0 = pass)
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { manifestOf, planDeploy } from "./deploy-plan.mjs";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const local = { "app/index.html": "a1", "css/x.css": "c1", "index.html": "i1", "js/a.js": "j1", "js/b.js": "b1", "sw.js": "s1" };

const first = planDeploy(local, null);
check("the first deploy uploads every file", same([...first.upload].sort(), Object.keys(local).sort()), JSON.stringify(first.upload));
check("…the service worker last, after the pages that load it", same(first.upload.slice(-3), ["app/index.html", "index.html", "sw.js"]), JSON.stringify(first.upload));
check("…and removes nothing", first.remove.length === 0, JSON.stringify(first.remove));

const same_again = planDeploy(local, { ...local });
check("nothing changed: nothing uploaded or removed", same_again.upload.length === 0 && same_again.remove.length === 0, JSON.stringify(same_again));

const before = { ...local, "js/a.js": "j0", "sw.js": "s0", "js/gone.js": "g0" };
delete before["js/b.js"];
const later = planDeploy(local, before);
check("a later deploy uploads only what changed or is new", same(later.upload, ["js/a.js", "js/b.js", "sw.js"]), JSON.stringify(later.upload));
check("…and removes what the app no longer has", same(later.remove, ["js/gone.js"]), JSON.stringify(later.remove));

const unchanged_sw = planDeploy(local, { ...local, "js/a.js": "j0" });
check("an unchanged service worker isn't uploaded again", same(unchanged_sw.upload, ["js/a.js"]), JSON.stringify(unchanged_sw.upload));

// The app's own files, as the deploy reads them.
const dir = mkdtempSync(join(tmpdir(), "deploy-plan-"));
try {
  mkdirSync(join(dir, "js/sub"), { recursive: true });
  writeFileSync(join(dir, "index.html"), "home");
  writeFileSync(join(dir, "js/sub/a.js"), "a");
  writeFileSync(join(dir, ".hidden"), "x");
  const read = manifestOf(dir);
  check("files are read with '/' paths, dot files left out", same(Object.keys(read), ["index.html", "js/sub/a.js"]), JSON.stringify(Object.keys(read)));
  check("each with the sha256 of its content", read["js/sub/a.js"] === "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb", read["js/sub/a.js"]);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const app = manifestOf(join(dirname(fileURLToPath(import.meta.url)), "../public"));
check("the real app has the files uploaded last", ["app/index.html", "index.html", "sw.js"].every((path) => path in app), "missing");

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

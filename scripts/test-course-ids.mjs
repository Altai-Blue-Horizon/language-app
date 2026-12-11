// A unit's id is never lost (docs/course-format.md): every unit id any committed version of a course plan
// (library/courses/<lang>.json) ever had is still a unit, or is listed in the plan's removed, so answers given in it stay
// attached and the id is never reused. Reads the plans' history with git (GitHub Actions checks out the full history).
// The rule is first tried on a small repository made here, with a unit dropped, to prove it fails.
//   node scripts/test-course-ids.mjs   (exit 0 = pass)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const git = (repo, ...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

/** Unit ids that were in a committed version of `path` (relative to repo) and are neither units nor removed now. */
export function lostIds(repo, path) {
  const now = JSON.parse(readFileSync(join(repo, path), "utf8"));
  const kept = new Set([...(now.units ?? []).map((u) => u.id), ...(now.removed ?? [])]);
  const lost = new Set();
  for (const commit of git(repo, "log", "--format=%H", "--", path).split("\n").filter(Boolean)) {
    let then;
    try {
      then = JSON.parse(git(repo, "show", `${commit}:${path}`));
    } catch {
      continue; // a commit that deleted the file, or one that isn't valid JSON
    }
    for (const unit of then.units ?? []) if (!kept.has(unit.id)) lost.add(unit.id);
  }
  return [...lost];
}

// The rule on a repository made for it: two versions, the second drops a unit, then lists it in removed.
{
  const repo = mkdtempSync(join(tmpdir(), "course-ids-"));
  try {
    git(repo, "init", "-q");
    git(repo, "config", "user.email", "test@example.org");
    git(repo, "config", "user.name", "test");
    mkdirSync(join(repo, "library/courses"), { recursive: true });
    const file = "library/courses/it.json";
    const write = (units, removed = []) => writeFileSync(join(repo, file), JSON.stringify({ units: units.map((id) => ({ id })), removed }));
    write(["hello", "bread", "sea"]);
    git(repo, "add", ".");
    git(repo, "commit", "-qm", "one");
    write(["hello", "bread"]);
    git(repo, "commit", "-qam", "two");
    check("a unit dropped without being listed as removed is found", JSON.stringify(lostIds(repo, file)) === '["sea"]', JSON.stringify(lostIds(repo, file)));
    write(["hello", "bread"], ["sea"]);
    git(repo, "commit", "-qam", "three");
    check("a unit listed as removed is fine", lostIds(repo, file).length === 0, JSON.stringify(lostIds(repo, file)));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
}

// The real plans.
const dir = join(ROOT, "library/courses");
const plans = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(".json")) : [];
if (!plans.length) console.log("     (no course plans yet)");
const shallow = git(ROOT, "rev-parse", "--is-shallow-repository").trim() === "true";
check("the history is complete (not a shallow checkout)", !shallow, "check out with fetch-depth: 0");
for (const name of plans) {
  const lost = lostIds(ROOT, `library/courses/${name}`);
  check(`${name}: no unit id lost`, lost.length === 0, `${lost.join(", ")}: keep them, or list them in removed`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

// What a deploy changes on the server (scripts/deploy-app.mjs): the app's files (public/) against the list the last deploy left there.
// Pure, so scripts/test-deploy-plan.mjs can check it without a server.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

// The app's files uploaded last, after every file they point to is in place: the pages, then the service worker (a phone
// that updates finds the new files already there).
export const APP_LAST = ["app/index.html", "index.html", "sw.js"];

// The deploy's own file on the server: the list of what it uploaded, with each file's hash.
export const MANIFEST_NAME = ".deploy-manifest.json";

/** Every file under `dir` as { "path/inside": sha256 }, paths with "/" whatever the system. Dot files are left out. */
export function manifestOf(dir) {
  const files = {};
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      if (name.startsWith(".")) continue;
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else files[relative(dir, full).split(sep).join("/")] = createHash("sha256").update(readFileSync(full)).digest("hex");
    }
  };
  walk(dir);
  return files;
}

/**
 * What to do so the server holds `local`, given the list the last deploy left (`remote`, or null when there is none:
 * then everything is uploaded). upload: new or changed files, the LAST ones at the end in that order; remove: files the
 * last deploy put there that the app no longer has (removed after the uploads). `last`: the files that go up last, in
 * that order (the app's by default).
 */
export function planDeploy(local, remote, last = APP_LAST) {
  const before = remote ?? {};
  const changed = Object.keys(local).filter((path) => before[path] !== local[path]);
  const upload = [...changed.filter((path) => !last.includes(path)).sort(), ...last.filter((path) => changed.includes(path))];
  const remove = Object.keys(before).filter((path) => !(path in local)).sort();
  return { upload, remove };
}

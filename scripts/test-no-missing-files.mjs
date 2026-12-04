#!/usr/bin/env node
// Every file the app refers to exists: imports (static and dynamic) and workers under public/js, the scripts and stylesheets the pages
// load, and the service worker's lists. A removal that leaves a reference behind fails here before it fails on a phone (4 Dec 2026).
// A planted reference to a missing file must be caught, so the test can fail.
// Usage: node scripts/test-no-missing-files.mjs   (exit 0 = pass)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(APP, "public");
const KINDS = /\.(js|mjs|css|html|json|svg|png|webp|woff2?)$/;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "vendor" ? [] : walk(path);
    return /\.(js|mjs|html)$/.test(name) ? [path] : [];
  });

/** The references in one file's text: [specifier]. */
function referencesIn(path, text) {
  const found = [];
  if (path.endsWith(".html")) {
    for (const m of text.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) found.push(m[1]);
    for (const m of text.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) found.push(m[1]);
    return found;
  }
  for (const m of text.matchAll(/(?:^|[\s;])(?:import|export)[^"'`;]*?from\s*["']([^"']+)["']/gm)) found.push(m[1]);
  for (const m of text.matchAll(/^import\s*["']([^"']+)["']/gm)) found.push(m[1]);
  for (const m of text.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)) found.push(m[1]);
  for (const m of text.matchAll(/new (?:Shared)?Worker\(\s*(?:new URL\()?\s*["']([^"']+)["']/g)) found.push(m[1]);
  if (path.endsWith("sw.js")) for (const m of text.matchAll(/^\s*"(\/[^"]+)",?\s*$/gm)) found.push(m[1]);
  return found;
}

/** The references that name no file: ["<file> → <specifier>"]. */
function missing(files) {
  const out = [];
  for (const [path, text] of files) {
    for (const raw of referencesIn(path, text)) {
      const spec = raw.split("?")[0].split("#")[0];
      if (!spec || /^(https?:|data:|blob:|\/\/)/.test(spec) || !KINDS.test(spec)) continue;
      const target = spec.startsWith("/") ? join(PUBLIC, spec) : resolve(dirname(path), spec);
      if (!existsSync(target)) out.push(`${relative(APP, path)} → ${raw}`);
    }
  }
  return out;
}

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${detail ? `: ${detail}` : ""}`);
  if (!ok) failed++;
};

const files = walk(PUBLIC).map((path) => [path, readFileSync(path, "utf8")]);
const planted = [
  [join(PUBLIC, "js/planted.js"), 'import { gone } from "./no-such-file.js";\nconst later = () => import("../no-such-page.js");'],
  [join(PUBLIC, "sw.js"), '  "/js/no-such-file.js",'],
  [join(PUBLIC, "app/planted.html"), '<link rel="stylesheet" href="/css/no-such-sheet.css">'],
];
check("PLANT: a missing import, a missing dynamic import, a missing service-worker entry and a missing stylesheet are each caught", missing(planted).length === 4, missing(planted).join("; "));
const found = missing(files);
check("every file the app refers to exists", found.length === 0, found.slice(0, 20).join("; "));
check("the reading of the app works", files.length > 200, `${files.length} files read`);

console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);

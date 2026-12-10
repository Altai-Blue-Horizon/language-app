#!/usr/bin/env node
// The sign-in page's words against its catalog (public/login/index.html, public/js/i18n/en/signin.js). It is written in English for the
// first paint, and public/js/page-words.js puts a shipped locale's words in by each piece's key. So every piece of text on it carries its key
// (data-t, data-t-alt for an image's description, data-t-label for what a screen reader says for a button, data-t-content for a meta's,
// data-t-placeholder for a field's example), says exactly its key's English, and every key of the catalog is on the page or shown by the
// page's script through t() (its messages). Each rule refuses a planted page. (The public home page was checked here too until it was
// parked on 10 Dec 2026: parked/front-page/, with this test as it was.)
// Usage: node scripts/test-site-pages.mjs (exit 0 = pass)
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Words that may stand on the page with no key: none (the app's name has its own, signin.appName).
const AS_IS = new Set();

const decode = (text) => text.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t\n\r]+/g, " ").replace(/^ | $/g, "");
const attr = (attrs, name) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(attrs);
  return m ? decode(m[1]) : null;
};

function problems(html, english, words, { scripted = new Set() } = {}) {
  const out = [];
  const says = (key) => words.get(key) ?? english[key][0];
  const used = new Set();
  const body = html.slice(html.indexOf("<body"));
  // Text right inside an element: it has a key, and says that key's English; else it's the name, standing as it is.
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)([^>]*)>([^<]*)(?=<)/g)) {
    const [, tag, attrs, raw] = m;
    const text = decode(raw);
    if (!text || tag === "script" || tag === "style") continue;
    const key = attr(attrs, "data-t");
    if (!key) {
      if (body.includes(m[0]) && !AS_IS.has(text)) out.push(`text with no key: “${text}”`);
      continue;
    }
    used.add(key);
    if (!(key in english)) out.push(`${key}: not in the catalog`);
    else if (says(key) !== text) out.push(`${key}: the page says “${text}”, the catalog “${says(key)}”`);
  }
  // An image's description, a meta's content and a field's example, by their keys.
  for (const [name, keyAttr] of [["alt", "data-t-alt"], ["content", "data-t-content"], ["placeholder", "data-t-placeholder"]]) {
    for (const m of html.matchAll(/<(img|meta|input|textarea)\b([^>]*)>/g)) {
      const attrs = m[2];
      const value = attr(attrs, name);
      const key = attr(attrs, keyAttr);
      if (key) {
        used.add(key);
        if (!(key in english)) out.push(`${key}: not in the catalog`);
        else if (says(key) !== value) out.push(`${key}: the page's ${name} says “${value}”, the catalog “${says(key)}”`);
      } else if (name === "alt" && value) out.push(`an image's description with no key: “${value}”`);
      else if (name === "placeholder" && value) out.push(`a field's example with no key: “${value}”`);
    }
  }
  // What a screen reader says for any element (a video, a button), by its key; only the name stands as it is.
  for (const m of html.slice(html.indexOf("<body")).matchAll(/<([a-z][a-z0-9]*)\b([^>]*\saria-label="[^"]*"[^>]*)>/g)) {
    const attrs = m[2];
    const value = attr(attrs, "aria-label");
    const key = attr(attrs, "data-t-label");
    if (key) {
      used.add(key);
      if (!(key in english)) out.push(`${key}: not in the catalog`);
      else if (says(key) !== value) out.push(`${key}: the page's label says “${value}”, the catalog “${says(key)}”`);
    } else if (value && !AS_IS.has(value)) out.push(`a label with no key: “${value}”`);
  }
  for (const key of Object.keys(english)) if (!used.has(key) && !scripted.has(key)) out.push(`${key}: not on the page`);
  return out;
}

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `: ${detail}`}`);
};
// ---------- the sign-in page ----------

const signin = (await import(pathToFileURL(join(APP, "public/js/i18n/en/signin.js")).href)).default;
const signinPage = readFileSync(join(APP, "public/login/index.html"), "utf8");
const plainWords = (english) => new Map(Object.entries(english).map(([key, [text]]) => [key, text]));
// The messages the page's script shows (public/js/signin.js and its rules): every "signin.…" key named there.
const scriptedKeys = (texts) => new Set(texts.flatMap((text) => [...text.matchAll(/"(signin\.[a-zA-Z]+)"/g)].map((m) => m[1])));
const signinScripts = ["public/js/signin.js", "public/js/signin-rules.js"].map((file) => readFileSync(join(APP, file), "utf8"));
const signinProblems = (html, english = signin, texts = signinScripts) => problems(html, english, plainWords(english), { scripted: scriptedKeys(texts) });
const realSignin = signinProblems(signinPage);
check("the sign-in page: every piece of text has its key and says its English; every key is on it or shown by its script", realSignin.length === 0, realSignin.slice(0, 6).join("; "));
check("every key is the sign-in page's (signin.…), described", Object.entries(signin).every(([key, [text, about]]) => key.startsWith("signin.") && typeof text === "string" && typeof about === "string" && about.length >= 20));
check("PLANT the sign-in heading changed on the page only: refused", signinProblems(signinPage.replace(">Sign in</h1>", ">Log in</h1>")).some((p) => p.startsWith("signin.title:")));
check("PLANT the field's example with no key: refused", signinProblems(signinPage.replace(' data-t-placeholder="signin.loginExample"', "")).some((p) => p.includes("field's example with no key")));
check("PLANT the field's example changed on the page only: refused", signinProblems(signinPage.replace('placeholder="e.g. aigerim or you@mail.com"', 'placeholder="e.g. a name"')).some((p) => p.startsWith("signin.loginExample:")));
check("PLANT a message the script no longer shows: refused", signinProblems(signinPage, signin, signinScripts.map((text) => text.replace('"signin.tooMany"', '"signin.wrong"'))).some((p) => p.startsWith("signin.tooMany:")));
check("PLANT a line with no key: refused", signinProblems(signinPage.replace("</main>", "<p>Words with no key.</p></main>")).some((p) => p.includes("text with no key")));
check("PLANT an image's description with no key: refused", signinProblems(signinPage.replace("</main>", '<img src="/icons/mark.svg" alt="A planted drawing"></main>')).some((p) => p.includes("description with no key")));
check("PLANT a button's label with no key: refused", signinProblems(signinPage.replace("</main>", '<button aria-label="A planted label"></button></main>')).some((p) => p.includes("label with no key")));
check("PLANT a key the page doesn't carry: refused", signinProblems(signinPage, { ...signin, "signin.unused": ["Never shown", "a key the page doesn't carry, planted"] }).some((p) => p.startsWith("signin.unused:")));
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

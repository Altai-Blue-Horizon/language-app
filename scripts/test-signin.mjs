#!/usr/bin/env node
// The sign-in page's rules (public/js/signin-rules.js): where it goes once signed in (?next=, only a page of this site, never the sign-in
// page itself), the notice it opens with, the fields checked before anything is sent, and the message for each answer of the server
// (plugin/abh-learn/includes/accounts.php), always a key of the catalog, never the server's own words. Each rule is run once on a planted
// mistake that it must refuse (PLANT lines). The page itself in a browser: tests/e2e/signin.py.
// Usage: node scripts/test-signin.mjs (exit 0 = pass)
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = await import(pathToFileURL(join(APP, "public/js/signin-rules.js")).href);
const catalog = (await import(pathToFileURL(join(APP, "public/js/i18n/en/signin.js")).href)).default;

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `: ${detail}`}`);
};

// ---------- where it goes ----------
const NEXT = [
  ["", "/app/", "no next: the app"],
  ["?next=%2Fapp%2F%23settings", "/app/#settings", "a page of the app, its place kept"],
  ["?next=%2Fapp%2F%23study%2Fit", "/app/#study/it", "a deeper place"],
  ["?next=%2F%2Fevil.example%2F", "/app/", "another site, written //…: the app"],
  ["?next=https%3A%2F%2Fevil.example%2F", "/app/", "another site's full address: the app"],
  ["?next=%2F%5Cevil.example", "/app/", "/\\…, which a browser reads as another site: the app"],
  ["?next=javascript%3Aalert(1)", "/app/", "a script: the app"],
  ["?next=%2Fapp%2F%0Aevil", "/app/", "a line break inside: the app"],
  ["?next=%2Flogin%2F", "/app/", "the sign-in page itself: the app"],
  ["?next=%2Flogin%3Fnext%3D%2Fapp%2F", "/app/", "the sign-in page with its own next: the app"],
];
const nextProblems = (nextPage) => NEXT.filter(([search, want]) => nextPage(search) !== want).map(([search, want, what]) => `${what}: ${search} → ${nextPage(search)}, wanted ${want}`);
const realNext = nextProblems(rules.nextPage);
check("?next=: a page of this site is followed; another site, a script or the sign-in page never", realNext.length === 0, realNext.join("; "));
const loose = (search) => new URLSearchParams(search).get("next") || "/app/";
check("PLANT ?next= followed as it is: refused", nextProblems(loose).some((p) => p.startsWith("another site")));

// ---------- the opening notice ----------
check("?signedout=1: “You've signed out.”", rules.openingNotice("?signedout=1") === "signin.signedOut");
check("?deleted=1: the deletion's notice", rules.openingNotice("?deleted=1") === "signin.deleted" && rules.openingNotice("?deleted=1&signedout=1") === "signin.deleted");
check("nothing before: no notice", rules.openingNotice("") === null && rules.openingNotice("?next=%2Fapp%2F") === null && rules.openingNotice("?signedout=yes") === null);

// ---------- the fields ----------
check("both fields filled: sent", rules.fieldsProblem("aigerim", "secret") === null);
check("an empty or blank nickname, or an empty password: asks for both, nothing sent", ["", "   "].every((l) => rules.fieldsProblem(l, "secret") === "signin.missing") && rules.fieldsProblem("aigerim", "") === "signin.missing");
check("a password of spaces is still a password (WordPress allows it)", rules.fieldsProblem("aigerim", "   ") === null);

// ---------- the server's answers ----------
const ANSWERS = [[null, "signin.offline"], [400, "signin.missing"], [401, "signin.wrongLogin"], [429, "signin.tooMany"], [403, "signin.wrong"], [500, "signin.wrong"], [503, "signin.wrong"]];
const answerProblems = (refusalKey) => ANSWERS.filter(([status, key]) => refusalKey(status) !== key).map(([status, key]) => `${status}: ${refusalKey(status)}, wanted ${key}`);
const realAnswers = answerProblems(rules.refusalKey);
check("each answer of the server has its message: no connection, a field left empty, a wrong password, too many tries, anything else", realAnswers.length === 0, realAnswers.join("; "));
check("PLANT too many tries said as a wrong password: refused", answerProblems((s) => (s === 429 ? "signin.wrongLogin" : rules.refusalKey(s))).length === 1);
const keys = [...new Set([...ANSWERS.map(([, key]) => key), "signin.signedOut", "signin.deleted"])];
check("every message is a key of the catalog", keys.every((key) => key in catalog), keys.filter((key) => !(key in catalog)).join(", "));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

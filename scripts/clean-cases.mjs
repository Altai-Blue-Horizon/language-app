// The cases that keep the server's cleaning (plugin/abh-learn/includes/clean.php) the same as the app's (public/js/lx/error-clean.js,
// lx/bug-rules.js): each input, and what the JavaScript gives for it. The plugin's test (tests/php/test-clean.php) checks PHP gives the same;
// scripts/test-clean-cases.mjs checks the file is what the JavaScript gives today, so a change to the app's rules can't leave PHP behind.
//   node scripts/clean-cases.mjs          writes scripts/fixtures/clean-cases.json
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { cleanMessage, cleanStack, appOwn, coarseBrowser, cleanPlace, cleanReport, groupKey } from "../public/js/lx/error-clean.js";
import { cleanText, cleanContext, imageTypeOf } from "../public/js/lx/bug-rules.js";

const V8 = `TypeError: Cannot read properties of undefined (reading 'length')
    at drawCards (https://app.example.org/js/know/today.js:120:15)
    at async Object.render [as draw] (https://app.example.org/js/shell/main.js:900:7)
    at chrome-extension://abcdefgh/content.js:1:1
    at https://cdn.example.com/lib.js:3:9
    at new Promise (<anonymous>)
    at file:///Users/someone/app/js/x.js:4:5`;
const SAFARI = `drawCards@https://app.example.org/js/know/today.js:120:15
render@https://app.example.org/js/shell/main.js?v=3#x:900:7
@https://app.example.org/js/lx/ui.js:10:2
global code@https://other.example/js/a.js:1:1`;
const FIREFOX = `drawCards@https://app.example.org/js/know/today.js:120:15
promise callback*render@https://app.example.org/js/shell/main.js:900:7`;
const CLEANED = "drawCards (/js/know/today.js:120:15)\n? (/js/shell/main.js:900:7)";
const MANY = Array.from({ length: 14 }, (_, i) => `    at f${i} (https://a.org/js/m${i}.js:${i + 1}:${i + 2})`).join("\n");

export const CASES = {
  message: [
    "Cannot read properties of undefined (reading 'length')",
    "Failed to fetch dynamically imported module: https://app.example.org/js/know/today.js",
    "Failed to fetch dynamically imported module: https://app.example.org/js/know/today.js.",
    "Load failed https://evil.example/collect?email=a@b.co and more",
    "data:text/html;base64,AAAA is not allowed",
    "Could not reach blob:https://x.org/1234-5678 or ws://host:80/socket!",
    "User ana.maria@example.org not found",
    'Unexpected token "secret value" in JSON',
    "Smart “quoted words” and «guillemets» and `backticks`",
    "It can't find 'my secret' but reads 'Object.keys'",
    "Token tok9f8e7d6c5b4a39281706f5e4d3c2b1a0 expired, user 1234567 and code 1234",
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa has no digits",
    "  spaced\n\tout   words  ",
    "non breaking spaces and ideographic　space",
    "x".repeat(400),
    "é".repeat(310),
    "😀".repeat(200),
    "",
    null,
    42,
    true,
    ["a", 1, null],
    { a: 1 },
    "https://app.example.org/js/../css/x.css and https://app.example.org/fonts/a b",
    "HTTPS://APP.EXAMPLE.ORG/js/a.js",
    "ftp://files.example/js/a.js",
  ],
  stack: [V8, SAFARI, FIREFOX, CLEANED, MANY, "", "not a stack", 42, "    at /js/a.js:1", "    at x (webkit-masked-url://hidden/:12:3)"],
  browser: [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.6; rv:133.0) Gecko/20100101 Firefox/133.0",
    "Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/115.0",
    "curl/8.5.0",
    "",
  ],
  place: ["/app/#settings/study/x", "/app/#study/session/learn", "/app/#Settings", "/app/", "/app/?q=secret#today", "GET /api/me", "/app/#a1/b", 7, "/app/#today/" + "x".repeat(30)],
  report: [
    { kind: "error", name: "TypeError", message: "x is undefined", stack: V8, place: "/app/#today", version: "1.2.3" },
    { kind: "rejection", name: "Error", message: "nope", stack: "", place: "/app/#study" },
    { kind: "rejection", message: "string reason" },
    { kind: "error", message: "Script error.", file: "", line: 0 },
    { kind: "error", message: "boom", file: "https://app.example.org/js/a.js", line: 3, col: 4 },
    { kind: "error", message: "boom", file: "https://ext.example/inject.js", line: 3, col: 4 },
    { kind: "error", message: "boom", file: "https://app.example.org/js/a.js", line: "7", col: null },
    { kind: "reload", name: "X", message: "anything", stack: V8, place: "/app/#settings/data", version: "9" },
    { kind: "probe-crash", message: "webgpu-adapter", place: "/app/#today", version: "1" },
    { kind: "probe-crash", message: "something else" },
    { kind: "weird", name: "1bad", message: "m", stack: SAFARI, version: "a version with spaces" },
    { kind: "error", stack: CLEANED },
    [],
    null,
    "text",
  ],
  groupKey: [
    { source: "client", kind: "error", name: "TypeError", message: "x 123 y", stack: "f (/js/a.js:1:2)\ng (/js/b.js:3:4)", place: "/app/#today" },
    { source: "client", kind: "rejection", name: "Error", message: "m", stack: "", place: "/app/#study" },
  ],
  text: ["  What happened\r\nnext\rline  ", "ok", "\u0000\u0007hi​﻿", "😀😀", "", 5, "x".repeat(2001)],
  context: [
    { screen: "/app/#settings/report/123", version: "1.0", device: "phone", installed: true, learning: "it", speaks: "en" },
    { screen: "?weird path", version: "bad version!", device: "fridge", installed: "yes", learning: "Italian", speaks: "kk-Cyrl" },
    null,
    { screen: "/app/#" + "a".repeat(250) },
  ],
  image: [
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0],
    [0xff, 0xd8, 0xff, 0xe0],
    [0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50],
    [0x47, 0x49, 0x46, 0x38],
    [],
  ],
};

// The one difference kept on purpose: a cut through an emoji leaves half of it in JavaScript (a lone surrogate); PHP's strings are UTF-8
// and can't hold half a character, so it drops it. The cases say so by dropping it from the JavaScript's answer too.
const whole = (value) =>
  typeof value === "string"
    ? value.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "")
    : Array.isArray(value)
      ? value.map(whole)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, whole(v)]))
        : value;

export function outputs() {
  return whole({
    message: CASES.message.map((input) => ({ input, output: cleanMessage(input) })),
    stack: CASES.stack.map((input) => ({ input, output: cleanStack(input, appOwn) })),
    browser: CASES.browser.map((input) => ({ input, output: coarseBrowser(input) })),
    place: CASES.place.map((input) => ({ input, output: cleanPlace(input) })),
    report: CASES.report.map((input) => ({ input, output: cleanReport(input) })),
    groupKey: CASES.groupKey.map((input) => ({ input, output: groupKey(input) })),
    text: CASES.text.map((input) => ({ input, output: cleanText(input) })),
    context: CASES.context.map((input) => ({ input, output: cleanContext(input) })),
    image: CASES.image.map((input) => ({ input, output: imageTypeOf(new Uint8Array(input)) })),
  });
}

export const FIXTURE = new URL("./fixtures/clean-cases.json", import.meta.url);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(FIXTURE, `${JSON.stringify(outputs(), null, 1)}\n`);
  console.log(`wrote ${fileURLToPath(FIXTURE)}`);
}

// Error reports, the app's side (public/js/lx/error-clean.js), in Node:
//   - cleaning: planted personal text (quoted words, addresses, links with queries, tokens, long numbers) never survives a message;
//     words of code do; stacks in V8's, Safari's and Firefox's formats keep only our own frames, without host or query; a browser
//     is its name, major version and system; a screen is its route names only;
//   - what's dropped: "Script error.", an extension's error, nothing to say; junk of any shape never throws;
//   - the reload report and when the app started again by itself.
// The server's side (storing, counting, the spike alert) is parked with Lexicommons' server: parked/server/scripts/test-errors.mjs.
// `node scripts/test-errors.mjs` (exit 0 = pass).

import assert from "node:assert/strict";

const clean = await import("../public/js/lx/error-clean.js");
const { cleanMessage, cleanStack, coarseBrowser, cleanPlace, cleanReport, groupKey, appOwn, workerOwn, ERROR_LIMITS, RELOAD, startedAgainByItself } = clean;

let failed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    console.log(`  ok    ${name}`);
  } catch (error) {
    failed++;
    console.log(`  FAIL  ${name}\n        ${String(error.stack ?? error).split("\n").slice(0, 6).join("\n        ")}`);
  }
};

const SECRETS = ["ik woon in Utrecht", "Mijn geheim", "someone@example.com", "q=private", "token=abc", "sk-or-v1-0123456789abcdef0123", "0612345678", "lexicommons.com", "evil.example"];
const noSecret = (text) => {
  for (const secret of SECRETS) assert.ok(!text.includes(secret), `"${secret}" survived in: ${text}`);
};

// ---------- cleaning ----------

await test("a message loses what could be someone's, and keeps the words of code", () => {
  const cases = [
    [`Unexpected token 'i', "ik woon in Utrecht" is not valid JSON`, `Unexpected token 'i', "…" is not valid JSON`],
    [`Cannot read properties of undefined (reading 'length')`, `Cannot read properties of undefined (reading 'length')`],
    [`No pack called “Mijn geheim” for someone@example.com`, `No pack called “…” for [email]`],
    [`Failed to fetch https://lexicommons.com/api/search?q=private&token=abc`, `Failed to fetch [link]`],
    [`at https://lexicommons.com/app/?q=private, then https://evil.example/x.`, `at [link], then [link].`],
    [`Failed to fetch dynamically imported module: https://lexicommons.com/js/study/session.js?v=98`, `Failed to fetch dynamically imported module: /js/study/session.js`],
    [`key sk-or-v1-0123456789abcdef0123 refused`, `key … refused`],
    [`call 0612345678 at index 42`, `call # at index 42`],
    [`can't find '${"x".repeat(60)}'`, `can't find '…'`],
    [`a ${"long ".repeat(200)}message`, null],
  ];
  for (const [input, want] of cases) {
    const got = cleanMessage(input);
    noSecret(got);
    if (want) assert.equal(got, want);
    else assert.ok(got.length <= ERROR_LIMITS.message && got.endsWith("…"), got);
  }
  for (const junk of [undefined, null, 42, {}, { toString: null }, Symbol("x"), [1, 2]]) assert.equal(typeof cleanMessage(junk), "string");
});

await test("a stack keeps our own frames, in any engine's format, without host, query or anyone else's code", () => {
  const v8 = [
    "TypeError: Cannot read properties of undefined (reading 'x')",
    "    at renderStudy (https://lexicommons.com/js/shell/study.js?v=98:120:15)",
    "    at async Object.open [as go] (https://lexicommons.com/js/shell/main.js?v=98:40:3)",
    "    at chrome-extension://abcdefghijklmnop/content.js:1:2",
    "    at https://lexicommons.com/js/lx/ui.js:9:1",
    "    at async Promise.all (index 0)",
  ].join("\n");
  assert.deepEqual(cleanStack(v8, appOwn), ["renderStudy (/js/shell/study.js:120:15)", "Object.open (/js/shell/main.js:40:3)", "? (/js/lx/ui.js:9:1)"]);
  const safari = ["renderStudy@https://lexicommons.com/js/shell/study.js?v=98:120:15", "@https://lexicommons.com/js/lx/ui.js:9:1", "safari-web-extension://x/y.js:3:4", "global code@https://lexicommons.com/js/shell/main.js:1:1"].join("\n");
  assert.deepEqual(cleanStack(safari, appOwn), ["renderStudy (/js/shell/study.js:120:15)", "? (/js/lx/ui.js:9:1)", "global code (/js/shell/main.js:1:1)"]);
  const firefox = ["renderStudy/<@https://lexicommons.com/js/shell/study.js:120:15", "moz-extension://x/y.js:3:4"].join("\n");
  assert.deepEqual(cleanStack(firefox, appOwn), ["? (/js/shell/study.js:120:15)"]);
  const worker = ["Error: D1_ERROR", "    at Object.fetch (index.js:1234:56)", "    at file:///Users/someone/app/src/app.ts:260:5", "    at x (file:///Users/someone/app/node_modules/hono/dist/hono.js:1:1)"].join("\n");
  assert.deepEqual(cleanStack(worker, workerOwn), ["Object.fetch (index.js:1234:56)", "? (app.ts:260:5)"]);
  const deep = Array.from({ length: 40 }, (_, i) => `    at f${i} (https://lexicommons.com/js/a.js:${i}:1)`).join("\n");
  assert.equal(cleanStack(deep, appOwn).length, ERROR_LIMITS.frames);
  assert.deepEqual(cleanStack(undefined, appOwn), []);
});

await test("a browser is its name, major version and system; a screen is its route names", () => {
  const uas = {
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1": "Safari 26 · iOS",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.7444.59 Safari/537.36": "Chrome 142 · macOS",
    "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36": "Chrome 142 · Android",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0": "Edge 142 · Windows",
    "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0": "Firefox 140 · Linux",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/142.0 Mobile/15E148 Safari/604.1": "Chrome 142 · iOS",
    "": "unknown",
    "curl/8.7.1": "other · other",
  };
  for (const [ua, want] of Object.entries(uas)) assert.equal(coarseBrowser(ua), want);
  assert.equal(cleanPlace("/app/#settings/study/packs"), "/app/#settings/study");
  assert.equal(cleanPlace("/app/#study/session/deck/nl-geheim-123"), "/app/#study/session");
  assert.equal(cleanPlace("/app/#read/book/mijn-boek"), "/app/#read/book");
  assert.equal(cleanPlace("/app/#explore?q=Mijn%20geheim"), "/app/");
  assert.equal(cleanPlace("/app/#know/words/ab12"), "/app/#know/words");
  assert.equal(cleanPlace("/app/?q=private#today"), "?");
  assert.equal(cleanPlace("GET /api/packs/:id"), "GET /api/packs/:id");
  assert.equal(cleanPlace(42), "");
});

await test("a report: what's dropped, and what's kept is clean", () => {
  assert.equal(cleanReport({ message: "Script error.", file: "", line: 0 }), null, "a script from elsewhere");
  assert.equal(cleanReport({ message: "boom", file: "chrome-extension://abc/content.js", line: 3, col: 1 }), null, "an extension's");
  assert.equal(cleanReport({ message: "", stack: "" }), null, "nothing to say");
  assert.equal(cleanReport({ kind: "error", message: "thrown where?", stack: "" }), null, "an error with no frame of ours: someone else's (the CSP allows no inline code)");
  assert.equal(cleanReport({ kind: "rejection", message: "boom", stack: "Error: boom\n    at x (chrome-extension://abc/c.js:1:1)" }), null, "a rejection only in an extension's code");
  assert.deepEqual(cleanReport({ kind: "rejection", message: "quota", stack: "" }), { kind: "rejection", name: "Error", message: "quota", stack: "", place: "", version: "" }, "a promise rejected with a plain value: kept");
  for (const junk of [null, 1, "x", [], { stack: 5, message: { toString: null } }]) assert.doesNotThrow(() => cleanReport(junk));
  const kept = cleanReport({
    kind: "rejection",
    name: "TypeError",
    message: `Unexpected token in "ik woon in Utrecht" from someone@example.com`,
    stack: "TypeError: x\n    at go (https://lexicommons.com/js/shell/main.js?v=98:10:2)\n    at chrome-extension://abc/content.js:1:1",
    place: "/app/#settings/account/Mijn geheim",
    version: "98",
  });
  assert.deepEqual(kept, { kind: "rejection", name: "TypeError", message: `Unexpected token in "…" from [email]`, stack: "go (/js/shell/main.js:10:2)", place: "/app/#settings/account", version: "98" });
  noSecret(JSON.stringify(kept));
  const fromFile = cleanReport({ message: "x is not defined", file: "https://lexicommons.com/js/lx/ui.js?v=98", line: 5, col: 7 });
  assert.equal(fromFile.stack, "? (/js/lx/ui.js:5:7)");
  const odd = cleanReport({ kind: "weird", name: "<script>", message: "m", stack: "    at f (https://h/js/a.js:1:1)", version: "../../x" });
  assert.deepEqual([odd.kind, odd.name, odd.version], ["error", "Error", ""]);
  // The same error at another line or with other numbers is one group; another function is another.
  const a = groupKey({ source: "client", ...cleanReport({ message: "index 3 out of range", stack: "    at f (https://h/js/a.js:10:1)" }) });
  const b = groupKey({ source: "client", ...cleanReport({ message: "index 7 out of range", stack: "    at f (https://h/js/a.js:12:9)" }) });
  const c = groupKey({ source: "client", ...cleanReport({ message: "index 7 out of range", stack: "    at g (https://h/js/a.js:12:9)" }) });
  assert.equal(a, b);
  assert.notEqual(a, c);
});

// ---------- reloads ----------

await test("the app started again by itself: only a reload of the Home Screen app on a touch screen, not its own, not after being hidden", () => {
  const phone = { type: "reload", installed: true, touch: true, own: false, lastSeen: "visible" };
  assert.equal(startedAgainByItself(phone), true);
  assert.equal(startedAgainByItself({ ...phone, lastSeen: null }), true, "last seen not known: told");
  // Each one thing different is no report: the control above passes, so each of these can only fail on its own rule.
  for (const [what, over] of [
    ["a first open", { type: "navigate" }],
    ["back or forward", { type: "back_forward" }],
    ["no navigation entry", { type: "" }],
    ["a browser tab (its reload is the person's)", { installed: false }],
    ["a computer's installed app (it has a reload key)", { touch: false }],
    ["the app's own Reload", { own: true }],
    ["ended while hidden (a phone freeing memory)", { lastSeen: "hidden" }],
  ]) {
    assert.equal(startedAgainByItself({ ...phone, ...over }), false, what);
  }
  assert.equal(startedAgainByItself({ ...phone, installed: "yes" }), false, "only a true installed counts");
});

await test("a reload report keeps its screen and the app's version, nothing else, whatever it's sent with", () => {
  const sent = cleanReport({
    kind: "reload",
    name: "TypeError",
    message: 'Mijn geheim "ik woon in Utrecht" someone@example.com',
    stack: "    at f (https://lexicommons.com/js/a.js:1:1)",
    file: "https://evil.example/x.js",
    line: 3,
    place: "/app/#explore/yours/Mijn-geheim-0612345678?q=private",
    version: "120",
    extra: "token=abc",
  });
  assert.deepEqual(sent, { kind: "reload", name: RELOAD.name, message: RELOAD.message, stack: "", place: "/app/#explore/yours", version: "120" });
  noSecret(JSON.stringify(sent));
  assert.deepEqual(cleanReport({ kind: "reload" }), { kind: "reload", name: RELOAD.name, message: RELOAD.message, stack: "", place: "", version: "" });
  assert.equal(cleanReport({ kind: "reload", version: "v 1; drop" }).version, "", "a version is a version or nothing");
  // A screen is its own kind of reload: the same screen twice is one group, another screen another.
  const key = (place) => groupKey({ source: "client", ...cleanReport({ kind: "reload", place }) });
  assert.equal(key("/app/#explore/yours"), key("/app/#explore/yours/other-pack"));
  assert.notEqual(key("/app/#explore/yours"), key("/app/#today"));
  // The control: an error still keeps its own words and frames (so the reload rule above is the reload's alone).
  const error = cleanReport({ kind: "error", name: "TypeError", message: "x is undefined", stack: "    at f (https://lexicommons.com/js/a.js:1:1)", place: "/app/#today", version: "120" });
  assert.equal(error.message, "x is undefined");
  assert.equal(error.stack, "f (/js/a.js:1:1)");
});

console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);

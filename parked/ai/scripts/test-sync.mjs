// The pack relay's half of scripts/test-sync.mjs (parked with the AI on 7 Dec 2026, with study/pack-inbox.js): the inbox taking a
// backlog over a storage copy, its next round once the page is gone, and a grammar download's 503. Runs from a copy put back at the
// repository's root, with pack-inbox.js back in public/js/study/.
// Syncing through your own storage (public/js/sync.js), in Node against a storage kept in memory. The engine: the
// merge; devices coming together through files of their own; nothing lost when devices write at once; a device that's
// gone leaving its copy; a deletion staying deleted (also on a device away for months); files nobody changed skipped;
// records a device turns down kept out of its merge and its file; limits on what's read; "__proto__" as a plain key.
// Study progress (public/js/study/progress.js) on two devices, each its own copy of the modules: their rows come
// together in the same order and the scheduler replays every unit the same on both; clearing everywhere covers rows
// the clearing device never saw, stays cleared, keeps later answers, and Undo on the other device brings it all back;
// rows from elsewhere checked field by field. Your packs (public/js/study/packs.js): the copy further along the
// changes from your AI wins whatever the clocks say, a delete beats an older copy, a pack made again beats its delete,
// and a copy past the relay's furthest change isn't taken. Blobs (files of their own, named by their content): written
// once by a device that has one, read by one that hasn't, kept only if its bytes check; your packs' recordings reaching
// a device that never had them through your storage alone. `node scripts/test-sync.mjs` (exit 0 = pass).

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { clearsAccount } from "./fixtures/clears-account.mjs";

// Each device is its own copy of the app's modules: an import from a module loaded as ?device=x is ?device=x too.
registerHooks({
  resolve(specifier, context, next) {
    const resolved = next(specifier, context);
    const device = context.parentURL?.startsWith("file:") ? new URL(context.parentURL).searchParams.get("device") : null;
    if (!device || !resolved.url.startsWith("file:") || !resolved.url.includes("/public/js/")) return resolved;
    const url = new URL(resolved.url);
    url.searchParams.set("device", device);
    return { ...resolved, url: url.href };
  },
});
// No IndexedDB or other tabs here (progress.js and packs.js keep things in memory), and one localStorage for every
// device: only the language, the study settings and which packs are off read it.
globalThis.BroadcastChannel = undefined;
const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k) };

// The account's side of clears (its rules: scripts/fixtures/clears-account.mjs), answering the app's fetches as
// /api/progress/clears would; down: no connection.
const clearsApi = clearsAccount();
const USER = "user-sync";
const APP = new URL("..", import.meta.url).pathname;
const account = { down: false, stale: null };
// What the server answers at other addresses (a change's clips): path → { status, bytes }.
const served = new Map();
globalThis.fetch = async (url, init = {}) => {
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  if (account.down) throw new TypeError("Failed to fetch");
  const path = String(url);
  if (served.has(path)) return new Response(served.get(path).bytes ?? null, { status: served.get(path).status });
  // An answer that left before the latest change (a slow GET): what the account said then.
  if (account.stale && path === "/api/progress/clears" && init.method !== "POST") {
    const stale = account.stale;
    account.stale = null;
    return json(200, stale);
  }
  try {
    if (path === "/api/progress/clears") return json(200, init.method === "POST" ? await clearsApi.addClear(USER, JSON.parse(init.body)) : await clearsApi.listClears(USER));
    const undo = /^\/api\/progress\/clears\/([^/]+)\/undo$/.exec(path);
    if (undo && init.method === "POST") return json(200, await clearsApi.undoClear(USER, undo[1]));
  } catch (error) {
    return json(400, { error: error.message });
  }
  return json(404, { error: `not here: ${path}` });
};

const moduleOf = (path, device) => new URL(`../public/js/${path}?device=${device}`, import.meta.url).href;
const device = async (name) => ({
  name,
  progress: await import(moduleOf("study/progress.js", name)),
  packs: await import(moduleOf("study/packs.js", name)),
  sync: await import(moduleOf("sync.js", name)),
});
const engine = await import(moduleOf("sync.js", "engine"));
const { canonical, fileText, fileTextSliced, hashText, hashTextSliced, mergeRecords, registerSync, SYNC_LIMITS, syncWith, winner } = engine;

let failed = 0;
let passed = 0;
async function test(name, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(`ok    ${name}${detail ? `: ${detail}` : ""}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${error.stack ?? error.message}`);
  }
}
const ok = (condition, message) => {
  if (!condition) throw new Error(message);
};
const eq = (actual, expected, what = "") => {
  const a = canonical(actual);
  const e = canonical(expected);
  if (a !== e) throw new Error(`${what}${what ? ": " : ""}${a.slice(0, 400)} ≠ ${e.slice(0, 400)}`);
};
const plain = (records) => JSON.parse(JSON.stringify(records));

/** A storage in memory: files with versions and sizes; a write given { version } happens only at that version. */
function memoryStore() {
  const files = new Map();
  let n = 0;
  const store = {
    files,
    reads: 0,
    writes: 0,
    async list() {
      return [...files].map(([name, f]) => ({ name, version: f.version, size: f.size ?? f.text.length }));
    },
    async read(name) {
      store.reads++;
      const f = files.get(name);
      if (!f) throw new Error(`${name} isn't there`);
      return f.text;
    },
    beforeWrite: null, // runs once, before the next write (another writer getting in first)
    async write(name, text, { version } = {}) {
      const hook = store.beforeWrite;
      store.beforeWrite = null;
      await hook?.(name);
      const f = files.get(name);
      if (version !== undefined && (version === null ? f : f?.version !== version)) {
        const error = new Error("conflict");
        error.conflict = true;
        throw error;
      }
      store.writes++;
      files.set(name, { text, version: `v${++n}` });
      return { version: `v${n}` };
    },
  };
  return store;
}
const recordsIn = (store, name) => JSON.parse(store.files.get(name).text).records;

/** A kind for the engine's tests: its records in memory, apply takes what's newer (turnDown: keys it refuses). */
function thing(local = {}, { id = "things", check, shard, shards, turnDown = [] } = {}) {
  const kind = {
    id,
    label: id,
    local,
    check,
    shard,
    shards,
    records: () => ({ ...kind.local }),
    apply(newer) {
      // (Defined, not assigned: a key such as "__proto__" is a key like any other.)
      for (const key of Object.keys(newer)) if (!turnDown.includes(key)) Object.defineProperty(kind.local, key, { value: newer[key], enumerable: true, writable: true, configurable: true });
      return turnDown.filter((key) => key in newer);
    },
  };
  return kind;
}
const TAG = "0a1b2c3d";
const [DA, DB, DC] = ["aaaaaaaa", "bbbbbbbb", "cccccccc"];
const own = (device, kind = "things", shard = "") => `lexicommons-${kind}${shard ? `.${shard}` : ""}.${TAG}.${device}.json`;
const NOW = Date.now();
const at = (t, value) => ({ at: NOW + t, value });
const gone = (t) => ({ at: NOW + t, gone: true });
/** Syncs a device's kind with a store, keeping what it remembers between syncs. */
const syncer = (store, dev, kind, remembered = {}) => () => syncWith(store, TAG, dev, remembered, [kind]);


// ---------- your packs ----------

const NL = JSON.parse(readFileSync(new URL("./fixtures/packs/check-nl.json", import.meta.url), "utf8"));
const PA = await device("pa");
const PB = await device("pb");
for (const d of [PA, PB]) {
  await d.packs.loadPacks();
  d.packs.setPacksAccount("acct-1");
  d.packs.setRelayLatest(100);
}
const packStore = memoryStore();
const packRemembered = { a: {}, b: {} };
const syncPA = () => PA.sync.syncWith(packStore, TAG, DA, packRemembered.a, undefined);
const syncPB = () => PB.sync.syncWith(packStore, TAG, DB, packRemembered.b, undefined);
const packOf = (d) => d.packs.yourPack("check-nl");


await test("pack inbox: a storage copy past 50 changes keeps its latest title when the backlog arrives", async () => {
  const [A, B] = [await device("backlog-a"), await device("backlog-b")];
  const { applyChange } = await import(moduleOf("study/pack-authoring.js", A.name));
  for (const d of [A, B]) {
    await d.packs.loadPacks();
    d.packs.setPacksAccount("acct-1");
    d.packs.setRelayLatest(60);
  }
  ok((await A.packs.savePack(NL)).ok, "A has the pack");
  const changes = [];
  for (let seq = 1; seq <= 60; seq++) {
    const change = seq === 1 || seq === 60
      ? { kind: "edit", name: seq === 1 ? "Old title" : "Latest title" }
      : { kind: "add", items: [{ id: `backlog-${seq}`, text: `kaart ${seq}`, means: `card ${seq}` }] };
    const id = `chg_backlog${seq}`;
    const next = applyChange(A.packs.yourPack(NL.id).pack, change);
    ok(next.pack, JSON.stringify(next.problems));
    const saved = await A.packs.savePack(next.pack, { by: "test", change: id, through: seq, applied: id });
    ok(saved.ok, JSON.stringify(saved.errors));
    changes.push({ id, seq, packId: NL.id, kind: change.kind, change, source: "device:A", said: "changed the pack" });
  }
  // B gets A's latest copy through storage before taking any of the relay's backlog.
  const store = memoryStore();
  await A.sync.syncWith(store, TAG, DA, {}, undefined);
  await B.sync.syncWith(store, TAG, DB, {}, undefined);
  const copy = plain(B.packs.yourPack(NL.id));
  eq(copy.changes.length, 50, "only the last 50 ids remain");
  ok(!copy.changes.includes(changes[0].id), "the first change's id is gone");
  eq([copy.pack.name, copy.through], ["Latest title", 60], "B has the latest copy");
  const globals = Object.fromEntries(["fetch", "document", "addEventListener", "matchMedia", "lxThemeSheets", "CSSStyleSheet", "setTimeout", "clearTimeout"].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const reports = [];
  let waiting = changes;
  try {
    globalThis.document = { hidden: true, documentElement: {}, addEventListener() {} };
    globalThis.addEventListener = () => {};
    globalThis.matchMedia = () => ({ matches: false });
    globalThis.lxThemeSheets = {};
    // theme.js makes its stylesheets when it loads; Node has none, and this test never draws one.
    globalThis.CSSStyleSheet = class { replaceSync() {} };
    globalThis.setTimeout = () => 0;
    globalThis.clearTimeout = () => {};
    globalThis.fetch = async (url, init = {}) => {
      const path = String(url);
      let body = {};
      if (path === "/api/packs/device") body = { latest: 60 };
      else if (path.startsWith("/api/packs/inbox?")) {
        body = { changes: waiting };
        waiting = [];
      } else if (/^\/api\/packs\/changes\/[^/]+\/report$/.test(path)) reports.push(JSON.parse(init.body));
      else if (!path.startsWith("/api/packs/copies/")) throw new Error(`not here: ${path}`);
      return new Response(JSON.stringify(body), { status: 200 });
    };
    const inbox = await import(moduleOf("study/pack-inbox.js", B.name));
    inbox.startPackInbox({ account: "acct-1" });
    await inbox.checkPackInbox();
    ok(inbox.packInboxStatus().ok, inbox.packInboxStatus().error);
    eq(B.packs.yourPack(NL.id).pack.name, "Latest title", "the backlog must not overwrite the latest title");
    eq(B.packs.yourPack(NL.id), copy, "the storage copy stays as it was");
    eq(reports.map((r) => r.state), changes.map(() => "applied"), "every change already covered is reported applied");
  } finally {
    for (const [key, descriptor] of Object.entries(globals)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

await test("pack inbox: its next round isn't scheduled once the page is gone (no error from a timer after a test)", async () => {
  const real = { fetch: globalThis.fetch, document: globalThis.document, addEventListener: globalThis.addEventListener, matchMedia: globalThis.matchMedia };
  const errors = [];
  const caught = (error) => errors.push(String(error?.message ?? error));
  process.on("unhandledRejection", caught);
  // Only the browser's device label is stood in, as in the inbox test below.
  const label = registerHooks({
    load(url, context, next) {
      if (url === moduleOf("lx/look-sync.js", "inbox-page-gone")) return { format: "module", source: 'export const deviceLabel = () => "P, browser";', shortCircuit: true };
      return next(url, context);
    },
  });
  try {
    globalThis.document = { hidden: true, documentElement: {}, addEventListener() {} };
    globalThis.addEventListener = () => {};
    globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    globalThis.fetch = async () => Response.json({ changes: [] });
    const inbox = await import(moduleOf("study/pack-inbox.js", "inbox-page-gone"));
    inbox.startPackInbox({ account: "acct-page-gone" });
    // The page goes while its first round is still out.
    delete globalThis.document;
    await new Promise((resolve) => setTimeout(resolve, 200));
    eq(errors.filter((message) => /document/.test(message)), [], "the round's end schedules nothing without a page");
  } finally {
    label.deregister();
    process.off("unhandledRejection", caught);
    for (const [key, value] of Object.entries(real)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});



await test("pack inbox: a grammar download's 503 leaves a valid update to retry after the grammar arrives", async () => {
  const d = await device("inbox-grammar");
  await d.packs.loadPacks();
  d.packs.setPacksAccount("acct-inbox");
  ok((await d.packs.savePack(NL, { by: "test" })).ok, "the pack is here");
  const grammar = await import(moduleOf("lang/grammar.js", d.name));
  const format = await import(moduleOf("study/pack-format.js", d.name));
  const next = structuredClone(grammar.seedGrammar("nl"));
  next.revision = 2;
  next.patterns["test-added"] = { name: "A new pattern", about: "A pattern published after this device's grammar.", after: [], source: { by: "A test", at: "2026-11-06" } };
  const checked = grammar.checkGrammar(next);
  ok(checked.grammar, JSON.stringify(checked.errors));
  const version = await grammar.grammarVersion(checked.grammar);
  const entry = grammar.grammarEntry(checked.grammar, version);
  const pack = d.packs.yourPack(NL.id).pack;
  const item = { ...pack.items[0], concepts: ["test-added"] };
  const updated = { ...pack, items: [item, ...pack.items.slice(1)] };
  const installed = d.packs.allPacks();
  ok(!format.checkPack(updated, { installed }).pack, "the old grammar doesn't know the pattern");
  const relayed = { id: "chg_grammar", packId: NL.id, kind: "update", seq: 1, source: "oauth:Test", said: "updated a sentence", change: { kind: "update", items: [item] } };
  const saved = Object.fromEntries(["fetch", "document", "addEventListener", "matchMedia", "setTimeout", "lxThemeSheets", "CSSStyleSheet"].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const keptGrammar = stored.get("lx.grammar.v1");
  const reports = [];
  let downloads = 0;
  try {
    // Only the inbox runs: no page is drawn and no background poll is scheduled.
    globalThis.document = { hidden: true, documentElement: {}, addEventListener() {} };
    globalThis.addEventListener = () => {};
    globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
    globalThis.setTimeout = () => 0;
    globalThis.lxThemeSheets = {};
    // theme.js makes its stylesheets when it loads; Node has none, and this test never draws one.
    globalThis.CSSStyleSheet = class { replaceSync() {} };
    globalThis.fetch = async (url, init = {}) => {
      const path = String(url);
      const json = (body) => Response.json(body);
      if (path === "/library/catalogue.json") return json({ grammar: { nl: entry } });
      if (path === entry.url) return downloads++, new Response(null, { status: 503 });
      if (path === "/api/packs/device") return json({ latest: 1 });
      if (path.startsWith("/api/packs/inbox?")) return json({ changes: [relayed] });
      if (path === `/api/packs/copies/${NL.id}`) return json({ ok: true });
      if (path === `/api/packs/changes/${relayed.id}/report`) return reports.push(JSON.parse(init.body)), json({ ok: true });
      throw new Error(`not here: ${path}`);
    };
    const inbox = await import(moduleOf("study/pack-inbox.js", d.name));
    inbox.startPackInbox({ account: "acct-inbox" });
    await inbox.checkPackInbox();
    const before = await d.packs.keptChange(relayed.id);
    const reportsBefore = reports.length;
    ok(downloads > 0, "the grammar download failed with 503");
    ok(grammar.useGrammar(checked.grammar, version), "the grammar arrives later");
    const valid = format.checkPack(updated, { installed });
    ok(valid.pack, `the update now passes validation: ${JSON.stringify(valid.errors)}`);
    await inbox.checkPackInbox();
    eq(d.packs.yourPack(NL.id).pack.items[0].concepts, ["test-added"], "redelivery applies the update after the grammar arrives");
    eq(before.outcome, null, "the failed download left no final receipt");
    eq(reportsBefore, 0, "no refusal was reported to the relay");
    eq((await d.packs.keptChange(relayed.id)).outcome, "applied", "the retry is kept as applied");
    eq(reports.map((report) => report.state), ["applied"], "only the applied result is reported");
  } finally {
    for (const [key, descriptor] of Object.entries(saved)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
    if (keptGrammar === undefined) stored.delete("lx.grammar.v1");
    else stored.set("lx.grammar.v1", keptGrammar);
  }
});

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

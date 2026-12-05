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
import { APP, workerEnv } from "./fixtures/worker-env.mjs";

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

// The account's side of clears (src/progress-clears.ts) on the real migrations in Node's SQLite, answering the app's
// fetches as /api/progress/clears would; down: no connection.
const { env, sqlite } = workerEnv();
const clearsApi = await import(join(APP, "src/progress-clears.ts"));
const USER = "user-sync";
sqlite.prepare("INSERT INTO users (id, name, created_at) VALUES (?, ?, ?)").run(USER, "Sync test", Date.now());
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
    if (path === "/api/progress/clears") return json(200, init.method === "POST" ? await clearsApi.addClear(env, USER, JSON.parse(init.body)) : await clearsApi.listClears(env, USER));
    const undo = /^\/api\/progress\/clears\/([^/]+)\/undo$/.exec(path);
    if (undo && init.method === "POST") return json(200, await clearsApi.undoClear(env, USER, undo[1]));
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

// ---------- the engine ----------



















// ---------- study progress on two devices ----------

const A = await device("a");
const B = await device("b");
await A.progress.loadProgress();
await B.progress.loadProgress();
const store = memoryStore();
const remembered = { a: {}, b: {} };
const syncA = () => A.sync.syncWith(store, TAG, DA, remembered.a, undefined);
const syncB = () => B.sync.syncWith(store, TAG, DB, remembered.b, undefined);
const realNow = Date.now;
// Runs fn as if it were time t (until its promise settles, for an async one).
const at$ = (t, fn) => {
  Date.now = () => t;
  let result;
  try {
    result = fn();
  } catch (error) {
    Date.now = realNow;
    throw error;
  }
  if (typeof result?.then === "function") return result.finally(() => (Date.now = realNow));
  Date.now = realNow;
  return result;
};
const T0 = Date.UTC(2026, 8, 20, 9); // September, so progress spans two monthly files
const DAY = 86_400_000;
const answer = (dev, t, concept, outcome = "right", skill = "read") => at$(t, () => dev.progress.record([{ concept, skill, outcome, test: "recall", activity: "test", lang: "nl" }]));

// Every unit's whole state on a device, at one moment.
function picture(dev, now) {
  const p = dev.progress;
  const units = p.studiedUnits("nl").sort();
  return { rows: p.allEvidence().map(({ id: _id, ...row }) => row), units: units.map((u) => p.unitState(u, { lang: "nl", now })), calibration: p.calibration({ stored: false }) };
}








let cleared = 0;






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















await test("pack inbox: a missing pack doesn't delete another device's valid account copy", async () => {
  const relay = await import(join(APP, "src/packs.ts"));
  const { env, sqlite, row } = workerEnv();
  const user = "user-inbox";
  const [a, b] = ["device-inbox-a", "device-inbox-b"];
  sqlite.prepare("INSERT INTO users (id, name, created_at) VALUES (?, ?, ?)").run(user, "Inbox", Date.now());
  for (const id of [a, b]) await relay.putDevice(env, user, id, id, []);
  await relay.putCopy(env, user, a, NL.id, { through: 0, pack: NL });
  const edited = await relay.editPack(env, user, "oauth:Test", { pack_id: NL.id, name: "Renamed" });
  ok(edited.ok, JSON.stringify(edited));
  const [change] = await relay.inbox(env, user, a);
  const A = await device("inbox-a");
  await A.packs.loadPacks();
  A.packs.setPacksAccount(user);
  // A applied the change and sent its copy before B, which has never had this pack, opens its inbox.
  ok((await A.packs.savePack({ ...NL, name: "Renamed" }, { by: "test", change: change.id, through: change.seq, account: user, applied: change.id })).ok, "applied on A");
  await relay.putCopy(env, user, a, NL.id, { through: change.seq, pack: A.packs.yourPack(NL.id).pack });
  await relay.report(env, user, a, change.id, { state: "applied" });
  const copy = row("SELECT pack, through FROM pack_copies WHERE user_id = ? AND pack_id = ?", user, NL.id);
  const real = { fetch, document: globalThis.document, addEventListener: globalThis.addEventListener, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
  const saved = stored.get("lx.pack-inbox.v1");
  // Only the browser's device label is stood in; the inbox and the relay run their own code.
  const label = registerHooks({
    load(url, context, next) {
      if (url === moduleOf("lx/look-sync.js", "inbox-b")) return { format: "module", source: 'export const deviceLabel = () => "B, browser";', shortCircuit: true };
      return next(url, context);
    },
  });
  try {
    stored.set("lx.pack-inbox.v1", JSON.stringify({ accounts: { [user]: { device: b } } }));
    globalThis.document = { hidden: true, addEventListener() {} };
    globalThis.addEventListener = () => {};
    // No timer of B's inbox may outlive the test: a pack change sets one for its next round, which would run against
    // a later test's stand-in server and report there (the grammar test's "no refusal was reported" failed that way).
    globalThis.setTimeout = () => 0;
    globalThis.clearTimeout = () => {};
    globalThis.fetch = async (url, init = {}) => {
      const path = new URL(url, "https://local.invalid");
      const body = init.body ? JSON.parse(init.body) : {};
      let answer;
      if (path.pathname === "/api/packs/device") answer = await relay.putDevice(env, user, body.device, body.label, body.packs, body.texts);
      else if (path.pathname === "/api/packs/inbox") answer = { changes: await relay.inbox(env, user, path.searchParams.get("device")) };
      else if (path.pathname === `/api/packs/copies/${NL.id}` && init.method === "DELETE") answer = await relay.deleteCopy(env, user, path.searchParams.get("device"), NL.id, Number(path.searchParams.get("through")));
      else if (path.pathname === `/api/packs/changes/${change.id}/report`) answer = await relay.report(env, user, body.device, change.id, body);
      else throw new Error(`unexpected request: ${init.method ?? "GET"} ${url}`);
      return Response.json(answer);
    };
    const inbox = await import(moduleOf("study/pack-inbox.js", "inbox-b"));
    inbox.startPackInbox({ account: user });
    await inbox.checkPackInbox();
    ok(inbox.packInboxStatus().ok, JSON.stringify(inbox.packInboxStatus()));
    eq(inbox.missingPacks().map((p) => p.id), [NL.id], "missing on B");
    eq(row("SELECT state FROM pack_deliveries WHERE change_seq = ? AND device_id = ?", change.seq, b).state, "missing", "B reported missing");
    eq(row("SELECT body FROM pack_changes WHERE id = ?", change.id).body, null, "the completed change's content is gone");
    eq(row("SELECT pack, through FROM pack_copies WHERE user_id = ? AND pack_id = ?", user, NL.id), copy, "A's account copy survives B's missing report");
    ok((await relay.editPack(env, user, "oauth:Test", { pack_id: NL.id, name: "Renamed again" })).ok, "a later AI edit still has its base");
  } finally {
    label.deregister();
    for (const [key, value] of Object.entries(real)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
    if (saved === undefined) stored.delete("lx.pack-inbox.v1");
    else stored.set("lx.pack-inbox.v1", saved);
  }
});

await test("the account's clears: the limit holds for clears sent at once, and a clear sent again is the one recorded", async () => {
  const OTHER = "user-clears";
  sqlite.prepare("INSERT INTO users (id, name, created_at) VALUES (?, ?, ?)").run(OTHER, "Clears", Date.now());
  const insert = sqlite.prepare("INSERT INTO progress_clears (user_id, id, before_at, at, undone) VALUES (?, ?, ?, ?, 0)");
  for (let i = 0; i < clearsApi.CLEAR_LIMITS.perAccount - 1; i++) insert.run(OTHER, i.toString(16).padStart(16, "0"), 1000, 1000);
  const ids = ["aaaaaaaaaaaaaaa1", "aaaaaaaaaaaaaaa2"];
  const results = await Promise.allSettled(ids.map((id) => clearsApi.addClear(env, OTHER, { id, before: Date.now() })));
  const n = sqlite.prepare("SELECT COUNT(*) AS n FROM progress_clears WHERE user_id = ?").get(OTHER).n;
  eq(n, clearsApi.CLEAR_LIMITS.perAccount, "no more than the limit");
  eq(results.filter((r) => r.status === "fulfilled").length, 1, "one of the two recorded");
  const recorded = results.find((r) => r.status === "fulfilled").value;
  eq(await clearsApi.addClear(env, OTHER, { id: recorded.id, before: 1 }), recorded, "sent again at the limit: the one recorded");
  await clearsApi.addClear(env, OTHER, { id: "bbbbbbbbbbbbbbbb", before: Date.now() + 2 * DAY }).then(
    () => ok(false, "a clear two days ahead was kept"),
    (error) => ok(/no later than a day/.test(error.message), error.message),
  );
});



// ---------- blobs: files of their own, named by their content ----------

const MP3 = ["boek-gelezen.mp3", "morgen-oma.mp3", "denk-regent.mp3"].map((name) => new Uint8Array(readFileSync(join(APP, "public/audio/starter-word-order/emma", name))));
const clipOf = (bytes) => `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}.mp3`;
/** A storage in memory that also keeps blobs (readBlob/writeBlob for files that are not JSON). */
function blobStore() {
  const store = memoryStore();
  let n = 0;
  store.writeBlob = async (name, blob, { version } = {}) => {
    const hook = store.beforeWrite;
    store.beforeWrite = null;
    await hook?.(name);
    const there = store.files.get(name);
    if (version !== undefined && (version === null ? there : there?.version !== version)) {
      const error = new Error("conflict");
      error.conflict = true;
      throw error;
    }
    store.writes++;
    store.files.set(name, { blob, size: blob.size, version: `b${++n}` });
    return { version: `b${n}` };
  };
  store.readBlob = async (name) => {
    store.reads++;
    return store.files.get(name).blob;
  };
  return store;
}
/** A blob kind in memory: what it has (name → Blob) and wants; check and keep take only bytes that hash to their name. */
function clipKind(have = new Map(), want = []) {
  const kind = {
    id: "clip",
    names: /^[0-9a-f]{16}\.(?:mp3|m4a)$/,
    have,
    want,
    refreshed: 0,
    refresh: async () => void kind.refreshed++,
    wanted: () => want,
    has: (name) => have.has(name),
    read: async (name) => have.get(name) ?? null,
    check: async (name, blob) => clipOf(new Uint8Array(await blob.arrayBuffer())) === name,
    keep: async (name, blob) => {
      if (!(await kind.check(name, blob))) return false;
      have.set(name, blob);
      return true;
    },
  };
  return kind;
}
const none = { up: 0, down: 0, repaired: 0, refused: 0, error: null };
const blobFile = (name, tag = TAG) => `lexicommons-clip.${tag}.${name}`;




/** Cache Storage in memory, one per device (each device's clips are its own). */
function cacheStorage() {
  const caches = new Map();
  return {
    async open(name) {
      if (!caches.has(name)) {
        // Keyed by path, as the app's addresses are; a Request (from keys) by its URL's path.
        const entries = new Map();
        const key = (url) => (typeof url === "string" ? url : new URL(url.url).pathname);
        caches.set(name, {
          keys: async () => [...entries.keys()].map((path) => new Request(`http://localhost${path}`)),
          put: async (url, response) => void entries.set(key(url), { blob: await response.blob(), headers: [...response.headers] }),
          match: async (url) => (entries.has(key(url)) ? new Response(entries.get(key(url)).blob, { headers: entries.get(key(url)).headers }) : undefined),
          delete: async (url) => entries.delete(key(url)),
        });
      }
      return caches.get(name);
    },
  };
}
const QA = { ...(await device("qa")), caches: cacheStorage() };
const QB = { ...(await device("qb")), caches: cacheStorage() };
for (const d of [QA, QB]) {
  d.clips = await import(moduleOf("study/clips.js", d.name));
  await d.packs.loadPacks();
  d.packs.setPacksAccount("acct-1");
  d.packs.setRelayLatest(100);
}
/** Runs fn as the device: its own Cache Storage. */
async function as(d, fn) {
  globalThis.caches = d.caches;
  try {
    return await fn();
  } finally {
    delete globalThis.caches;
  }
}
const clipStore = blobStore();
const clipRemembered = { a: {}, b: {} };






console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

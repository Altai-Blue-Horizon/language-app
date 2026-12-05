// Your words (read/bank.js, "word-bank": the words you've said you know) through your own storage (public/js/sync.js), in Node against a
// storage kept in memory, on devices that are each their own copy of the modules (and their own localStorage): a word taken out and added
// again, a sync's words reaching the bank's listeners without asking for another sync, the kind's check against what a file could carry,
// and one file per kind and device. (Kept from Lexicommons' test-reader-sync.mjs; the reader's own kinds, where you are, highlights and
// texts, are parked with it: parked/reader/scripts/test-reader-sync.mjs.) `node scripts/test-word-bank-sync.mjs` (exit 0 = pass).
import { registerHooks } from "node:module";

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
// No other tabs, and each device its own localStorage (the word bank lives there): the device whose turn it is.
globalThis.BroadcastChannel = undefined;
globalThis.addEventListener ??= () => {};
let current = null;
globalThis.localStorage = {
  getItem: (k) => current.storage.get(k) ?? null,
  setItem: (k, v) => current.storage.set(k, String(v)),
  removeItem: (k) => current.storage.delete(k),
};

const moduleOf = (path, device) => new URL(`../public/js/${path}?device=${device}`, import.meta.url).href;
const TAG = "0a1b2c3d";
/** A device: its modules, its localStorage, its id in the files' names, and what it remembers between syncs. */
async function device(name, id) {
  const dev = { name, id, storage: new Map(), remembered: {} };
  current = dev;
  dev.bank = await import(moduleOf("read/bank.js", name));
  dev.sync = await import(moduleOf("sync.js", name));
  dev.kinds = [dev.bank.bankSync];
  return dev;
}
/** Runs fn as device dev (its localStorage). */
const on = async (dev, fn) => {
  current = dev;
  return fn(dev);
};

/** A storage in memory: files with versions; a write given { version } happens only at that version. */
function memoryStore() {
  const files = new Map();
  let n = 0;
  return {
    files,
    async list() {
      return [...files].map(([name, f]) => ({ name, version: f.version, size: f.text.length }));
    },
    async read(name) {
      return files.get(name).text;
    },
    async write(name, text, { version } = {}) {
      const f = files.get(name);
      if (version !== undefined && (version === null ? f : f?.version !== version)) {
        const error = new Error("conflict");
        error.conflict = true;
        throw error;
      }
      files.set(name, { text, version: `v${++n}` });
      return { version: `v${n}` };
    },
  };
}
const STORE = memoryStore();
const sync = (dev) => on(dev, (d) => d.sync.syncWith(STORE, TAG, d.id, d.remembered, d.kinds));
const later = () => new Promise((r) => setTimeout(r, 4));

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

const A = await device("a", "aaaaaaaa");
const B = await device("b", "bbbbbbbb");
const C = await device("c", "cccccccc");
const BOOK = "storyweaver-1-een-boek";

// ---------- your words ----------

await test("your words: added here, they reach the other device; taken out there, they're out here; added again, they're back", async () => {
  await on(A, (d) => {
    d.bank.addWord("nl", "kat", { at: 12, book: BOOK });
    d.bank.addWord("nl", "boom");
  });
  await sync(A);
  await sync(B);
  ok(await on(B, (d) => d.bank.inBank("nl", "kat") && d.bank.inBank("nl", "boom")), "B has both");
  ok((await on(B, (d) => d.bank.bankEntry("nl", "kat")))?.at === 12, "with where it was added");
  await later();
  await on(B, (d) => d.bank.removeWord("nl", "kat"));
  await sync(B);
  await sync(A);
  ok(await on(A, (d) => !d.bank.inBank("nl", "kat") && d.bank.inBank("nl", "boom")), "kat out on A, boom still in");
  await later();
  await on(A, (d) => d.bank.addWord("nl", "kat"));
  await sync(A);
  await sync(B);
  ok(await on(B, (d) => d.bank.inBank("nl", "kat")), "kat back on B");
});

await test("your words: what a sync brings in reaches the reader (the bank's listeners), but doesn't ask for another sync", async () => {
  let heard = 0;
  let asked = 0;
  const stopHearing = await on(B, (d) => d.bank.onBankChange(() => heard++));
  await on(B, (d) => d.bank.bankSync.onChange(() => asked++));
  await later();
  await on(A, (d) => d.bank.addWord("nl", "vogel"));
  await sync(A);
  await sync(B);
  ok(heard === 1 && asked === 0, `from the sync: heard ${heard}, asked ${asked}`);
  await on(B, (d) => d.bank.addWord("nl", "huis"));
  ok(heard === 2 && asked === 1, `from B itself: heard ${heard}, asked ${asked}`);
  stopHearing();
});

await test("your words: the check takes only a known language, a word as the bank keys it, and { at, book }", () => {
  const { check } = A.bank.bankSync;
  const value = { at: 3, book: BOOK };
  ok(check({ at: 1, value }, "nl:kat"), "a good one");
  ok(check({ at: 1, value: { at: null, book: null } }, "nl:'s morgens"), "with an apostrophe, nowhere in particular");
  ok(check({ at: 1, gone: true }, "nl:kat"), "a deletion");
  for (const [key, record, why] of [
    ["nl:__proto__", { at: 1, value }, "__proto__"],
    ["__proto__:kat", { at: 1, value }, "a language that's __proto__"],
    ["xx:kat", { at: 1, value }, "a language that isn't one"],
    ["nl:Kat", { at: 1, value }, "a capital"],
    ["nl:", { at: 1, value }, "no word"],
    ["kat", { at: 1, value }, "no language"],
    ["nl:kat\u0000", { at: 1, value }, "a control character"],
    ["nl:kat", { at: 1, value: { at: -1, book: null } }, "a negative place"],
    ["nl:kat", { at: 1, value: { at: 1, book: "Een Boek" } }, "a book id of the wrong shape"],
    ["nl:kat", { at: 1, value: { at: 1, book: null, gone: true } }, "a field too many"],
  ]) ok(!check(record, key), `refused: ${why}`);
  return "10 refusals";
});

await test("the files: one per kind and device, named for the account, never more", async () => {
  // C hasn't synced since the words came: a device writes a kind's file once it has something of it.
  await sync(C);
  ok(await on(C, (d) => d.bank.inBank("nl", "vogel")), "C has the words now");
  const names = [...STORE.files.keys()].sort();
  for (const kind of ["word-bank"]) {
    for (const dev of [A, B, C]) ok(names.includes(`lexicommons-${kind}.${TAG}.${dev.id}.json`), `${kind} of ${dev.name}: ${names}`);
  }
  return `${names.length} files`;
});

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

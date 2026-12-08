#!/usr/bin/env node
// Your look on every device through the account's copy (public/js/lx/look-account.js, Rafael, 7 Dec 2026: question 3, option A), with
// sync.js's own engine on a storage in memory and two devices, each a theme engine stand-in (the library, the theme in use, the pictures):
// a theme of yours and its picture reach the other device, which never chose a theme and so takes the account's; a later choice wins;
// an edit to the theme in use shows on the other device; a deleted theme travels as deleted; a choice of a theme not here yet waits for
// it; a theme the app's check would change (unsafe CSS, a bad token) and a picture whose bytes aren't its name are never taken; and a look
// another device's guard undoes stays undone there, without reaching the others or being tried again. Each rule is run once on a planted
// mistake in look-account.js (each caught, 7 Dec 2026: the check made loose, the picture check open, the wait dropped, a
// never-chosen device stamped as chosen, an edit not shown). `node scripts/test-look-account.mjs` (exit 0 = pass).
import { createHash } from "node:crypto";

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { lookKinds, checkedContent, imageName, IMAGE_NAME } = await import("../public/js/lx/look-account.js");
const { syncWith } = await import("../public/js/sync.js");
const rules = await import("../public/js/lx/look-rules.js");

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
const eq = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)?.slice(0, 300)} ≠ ${JSON.stringify(b)?.slice(0, 300)}`);
const sha = async (blob) => createHash("sha256").update(Buffer.from(await blob.arrayBuffer())).digest("hex");

/** A storage in memory, with blobs: what sync.js asks of your account's copy. */
function memoryStore() {
  const files = new Map();
  let n = 0;
  const put = (name, value, version) => {
    const f = files.get(name);
    if (version !== undefined && (version === null ? f : f?.version !== version)) throw Object.assign(new Error("conflict"), { conflict: true });
    files.set(name, { ...value, version: `v${++n}` });
    return { version: `v${n}` };
  };
  return {
    files,
    list: async () => [...files].map(([name, f]) => ({ name, version: f.version, size: f.blob ? f.blob.size : f.text.length })),
    read: async (name) => files.get(name).text,
    write: async (name, text, { version } = {}) => put(name, { text }, version),
    readBlob: async (name) => files.get(name).blob,
    writeBlob: async (name, blob, { version } = {}) => put(name, { blob }, version),
  };
}

/** A device: a theme engine stand-in, its stamps, and its look kinds. breaks(look): whether that look breaks this page (the guard). */
function device(name, { breaks = () => false } = {}) {
  const library = new Map();
  const images = new Map();
  let inUse = { theme: null, base: "graphite" };
  let shownLook = null; // the look on screen, when it's a theme of yours
  let stamp = null;
  const listeners = new Set();
  const changed = (kind) => listeners.forEach((fn) => fn(kind));
  const d = {
    name,
    library,
    images,
    uses: [],
    arrived: 0,
    inUse: () => ({ ...inUse }),
    engine: {
      entries: () => [...library.values()].map((e) => structuredClone(e)),
      entry: (id) => (library.has(id) ? structuredClone(library.get(id)) : null),
      put: (entry) => library.set(entry.id, structuredClone(entry)),
      synced: () => changed("library-sync"),
      inUse: () => ({ ...inUse }),
      async use(choice) {
        d.uses.push(choice);
        if (breaks(choice, library.get(choice.theme)?.look)) {
          // theme.js's guard puts the page's look back, and writes it through to the theme in use (write → writeThrough).
          if (inUse.theme && shownLook) library.set(inUse.theme, { ...library.get(inUse.theme), look: structuredClone(shownLook), updatedAt: Date.now() });
          changed("reverted");
          throw new Error("That look hid the tabs, so it was undone");
        }
        inUse = { ...choice };
        shownLook = choice.theme ? structuredClone(library.get(choice.theme)?.look) : null;
        changed("remote");
      },
      onChange: (fn) => listeners.add(fn),
      hasImage: async (hash) => images.has(hash),
      image: async (hash) => images.get(hash) ?? null,
      async storeImage(hash, blob) {
        if ((await sha(blob)) !== hash) throw new Error("damaged");
        images.set(hash, blob);
      },
      imagesArrived: () => d.arrived++,
      sha256: sha,
    },
    stamps: { get: () => stamp, set: (s) => (stamp = { ...s }) },
    // What a person does here.
    makeTheme(id, look, at) {
      library.set(id, { id, look: rules.themeContent(look), rev: 0, synced: null, deleted: false, syncedDeleted: false, account: null, createdBy: "device", createdAt: at, updatedAt: at });
      changed("library");
    },
    editTheme(id, patch, at) {
      const e = library.get(id);
      library.set(id, { ...e, look: rules.themeContent({ ...e.look, ...patch }), updatedAt: at });
      changed("tokens");
    },
    deleteTheme(id, at) {
      library.set(id, { ...library.get(id), deleted: true, updatedAt: at });
      changed("library");
    },
    choose(theme, base) {
      inUse = { theme, base };
      shownLook = theme ? structuredClone(library.get(theme)?.look) : null;
      changed("switch");
    },
  };
  const kinds = lookKinds(d.engine, d.stamps);
  d.kinds = kinds;
  d.remembered = {};
  return d;
}
const TAG = "0a1b2c3d";
const DEV = { a: "aaaaaaaa", b: "bbbbbbbb", c: "cccccccc" };
const sync = (store, d) => syncWith(store, TAG, DEV[d.name], d.remembered, [d.kinds.look], Date.now(), [d.kinds.images]);
const both = async (store, ...ds) => {
  for (let i = 0; i < 2; i++) for (const d of ds) await sync(store, d);
};

const PNG = new Blob([Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from("a horse in the Altai")])], { type: "image/png" });
const HASH = await sha(PNG);
const BLUE = { name: "Blue", base: "graphite", tokens: { "--accent": "#2563eb" }, css: "", images: { background: { hash: HASH, type: "image/png", size: PNG.size, name: "horse.png" } } };
const THEME = "blue12345";

await test("a theme of yours and its picture reach the other device, which never chose a theme and takes the account's", async () => {
  const store = memoryStore();
  const [a, b] = [device("a"), device("b")];
  a.makeTheme(THEME, BLUE, 1000);
  a.images.set(HASH, PNG);
  a.choose(THEME, "graphite");
  await both(store, a, b);
  eq(b.library.get(THEME)?.look, a.library.get(THEME).look, "the theme's content");
  ok(b.images.has(HASH) && (await sha(b.images.get(HASH))) === HASH, "its picture, its bytes checked");
  ok(b.arrived > 0, "the picture shown once it came");
  eq(b.inUse(), { theme: THEME, base: "graphite" }, "in use there too");
  eq(a.inUse(), { theme: THEME, base: "graphite" }, "and still here");
  ok([...store.files.keys()].some((f) => f === `lexicommons-look-image.${TAG}.${HASH}.png`), "the picture is a file of its own, named by its hash");
});

await test("a later choice wins, on both", async () => {
  const store = memoryStore();
  const [a, b] = [device("a"), device("b")];
  a.makeTheme(THEME, BLUE, 1000);
  a.choose(THEME, "graphite");
  await both(store, a, b);
  await new Promise((r) => setTimeout(r, 5));
  b.choose(null, "dawn");
  await both(store, b, a);
  eq(a.inUse(), { theme: null, base: "dawn" }, "A follows B's later choice");
  eq(b.inUse(), { theme: null, base: "dawn" }, "B keeps it");
});

await test("an edit to the theme in use shows on the other device; a deleted theme travels as deleted", async () => {
  const store = memoryStore();
  const [a, b] = [device("a"), device("b")];
  a.makeTheme(THEME, { ...BLUE, images: {} }, 1000);
  a.choose(THEME, "graphite");
  await both(store, a, b);
  const before = b.uses.length;
  a.editTheme(THEME, { tokens: { "--accent": "#16a34a" } }, 2000);
  await both(store, a, b);
  eq(b.library.get(THEME).look.tokens, { "--accent": "#16a34a" }, "the edit");
  ok(b.uses.length > before, "shown there, through the guard");
  a.makeTheme("other1234", { ...BLUE, name: "Other", images: {} }, 3000);
  await both(store, a, b);
  a.deleteTheme("other1234", 4000);
  await both(store, a, b);
  eq(b.library.get("other1234")?.deleted, true, "deleted there too, kept to bring back");
});

await test("a choice of a theme that isn't here yet waits for it, and is taken once it comes from another device", async () => {
  const store = memoryStore();
  const [a, b, c] = [device("a"), device("b"), device("c")];
  a.makeTheme(THEME, { ...BLUE, images: {} }, 1000);
  a.choose(THEME, "graphite");
  // A's file holds only its choice (the theme reaches the account from another device, C, later).
  const { look } = a.kinds;
  const { fileText } = await import("../public/js/sync.js");
  await store.write(`lexicommons-look.${TAG}.${DEV.a}.json`, fileText(look, TAG, { "in-use": look.records()["in-use"] }), { version: null });
  await sync(store, b);
  eq(b.inUse(), { theme: null, base: "graphite" }, "not taken while the theme isn't here");
  // The theme alone arrives in another device's file (written straight to the account, so no device passes A's choice along).
  c.makeTheme(THEME, { ...BLUE, images: {} }, 1000);
  await store.write(`lexicommons-look.${TAG}.${DEV.c}.json`, fileText(c.kinds.look, TAG, { [`t:${THEME}`]: c.kinds.look.records()[`t:${THEME}`] }), { version: null });
  await sync(store, b);
  eq(b.inUse(), { theme: THEME, base: "graphite" }, "taken once it is (A's file read again)");
});

await test("a theme the app's check would change, or a malformed record, is never taken", async () => {
  const unsafe = [
    { ...BLUE, images: {}, css: "body { background: url(javascript:alert(1)) }" },
    { ...BLUE, images: {}, tokens: { "--accent": "red; } body { display: none" } },
    { ...BLUE, images: { background: { hash: "nothex", type: "image/png", size: 10, name: "x" } } },
    { ...BLUE, images: {}, base: "not-a-theme" },
  ];
  for (const look of unsafe) ok(checkedContent(look) === null, `refused: ${JSON.stringify(look).slice(0, 120)}`);
  ok(checkedContent(rules.themeContent({ ...BLUE })) !== null, "a theme the app made passes");
  // The check would quietly change these (no note): taken as they are, they'd be what the app never made.
  ok(checkedContent({ ...rules.themeContent(BLUE), script: "x" }) === null, "a field a look doesn't have: refused");
  ok(checkedContent({ ...rules.themeContent(BLUE), name: "  Blue  " }) === null, "a name the check would trim: refused");
  const b = device("b");
  const { check } = b.kinds.look;
  ok(!check({ at: 1, value: { look: unsafe[0], createdAt: 1, deleted: false } }, `t:${THEME}`), "unsafe CSS: refused");
  ok(!check({ at: 1, value: { look: rules.themeContent(BLUE), createdAt: 1, deleted: false, extra: 1 } }, `t:${THEME}`), "an unknown field: refused");
  ok(!check({ at: 1, value: { look: rules.themeContent(BLUE), createdAt: 1, deleted: false } }, "t:BAD"), "a key that isn't a theme id: refused");
  ok(!check({ at: 1, gone: true }, `t:${THEME}`), "a deletion of a record: refused");
  ok(!check({ at: 1, value: { theme: "x", base: "graphite" } }, "in-use"), "a choice of a theme id that isn't one: refused");
  ok(check({ at: 1, value: { look: rules.themeContent(BLUE), createdAt: 1, deleted: false } }, `t:${THEME}`), "a good theme: taken");
});

await test("a picture whose bytes aren't its name is never kept", async () => {
  const store = memoryStore();
  const [a, b] = [device("a"), device("b")];
  a.makeTheme(THEME, BLUE, 1000);
  await sync(store, a);
  // Someone puts other bytes under the picture's name.
  await store.writeBlob(`lexicommons-look-image.${TAG}.${HASH}.png`, new Blob(["not the horse"], { type: "image/png" }), { version: null });
  await sync(store, b);
  ok(!b.images.has(HASH), "not kept");
  ok(!(await b.kinds.images.check(`${HASH}.png`, new Blob(["not the horse"], { type: "image/png" }))), "the picture kind's own check refuses it");
  ok(await b.kinds.images.check(`${HASH}.png`, PNG), "and takes the right bytes");
  ok(b.library.has(THEME), "the theme itself is still taken");
  eq(imageName({ hash: HASH, type: "image/png" }), `${HASH}.png`, "names: hash and type");
  ok(!IMAGE_NAME.test(`${HASH}.html`) && imageName({ hash: HASH, type: "text/html" }) === null, "never another type");
});

await test("a look another device's guard undoes stays undone there, quietly: the others keep it, and it isn't tried again", async () => {
  const store = memoryStore();
  const a = device("a");
  const b = device("b", { breaks: (choice) => choice.theme === THEME });
  b.choose(null, "dawn");
  await new Promise((r) => setTimeout(r, 5));
  a.makeTheme(THEME, { ...BLUE, images: {} }, 1000);
  a.choose(THEME, "graphite");
  await both(store, a, b);
  eq(b.inUse(), { theme: null, base: "dawn" }, "B keeps the look that works there");
  const tries = b.uses.filter((u) => u.theme === THEME).length;
  ok(tries >= 1, "B tried it, through the guard");
  await both(store, a, b, a, b);
  eq(a.inUse(), { theme: THEME, base: "graphite" }, "A keeps its choice: B's look didn't travel");
  eq(b.uses.filter((u) => u.theme === THEME).length, tries, "B doesn't try it again every sync");
  eq(b.library.get(THEME)?.look.name, "Blue", "B still has the theme, to fix or try again");
  // Someone chooses anew on B: that travels as ever.
  await new Promise((r) => setTimeout(r, 5));
  b.choose(null, "graphite");
  await both(store, b, a);
  eq(a.inUse(), { theme: null, base: "graphite" }, "a new choice on B reaches A");
});

await test("an edit another device's guard undoes: the theme there keeps the edit as it came, and the editing device keeps it too", async () => {
  const store = memoryStore();
  const a = device("a");
  const b = device("b", { breaks: (_, look) => look?.tokens?.["--accent"] === "#000000" });
  a.makeTheme(THEME, { ...BLUE, images: {} }, 1000);
  a.choose(THEME, "graphite");
  await both(store, a, b);
  eq(b.inUse(), { theme: THEME, base: "graphite" }, "both on the theme");
  a.editTheme(THEME, { tokens: { "--accent": "#000000" } }, 2000);
  await both(store, a, b, a, b);
  eq(a.library.get(THEME).look.tokens, { "--accent": "#000000" }, "A keeps its edit: B's undo didn't travel");
  eq(b.library.get(THEME).look.tokens, { "--accent": "#000000" }, "B's theme holds the edit as it came, though B shows its old look");
});

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

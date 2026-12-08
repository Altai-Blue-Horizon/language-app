// Your look on every device, through the account's copy (sync.js, kind "look"), as your progress and packs go (Rafael, 7 Dec 2026:
// question 3, option A). The server keeps it as files it never reads; each device checks what arrives with the app's own rules before
// using it (look-rules.js checkLook, and through it css-safety.js). Lexicommons' look relay (look-sync.js), built so your AI could change
// your look, is parked with the AI (parked/ai).
//
// Records (one file per device; the newer wins, key by key):
//   t:<theme id>  { at: its last change, value: { look: the theme's content, createdAt, deleted } }: each theme of yours, a deleted one
//                 too (so it can be brought back everywhere). Taken only if the app's check leaves it exactly as it came.
//   in-use        { at: when it was chosen, value: { theme: one of yours or null, base: the built-in theme } }: which theme is in use.
//                 A device that never chose one here (at 0) takes the account's.
// A theme's pictures travel as files of their own (sync.js blobs, kind "look-image", <sha-256>.<type>), each once, kept here only when
// its bytes hash to its name; a theme that arrives before its pictures shows them as they come.
// A look from another device goes through the theme engine's guard (a look that breaks the page is undone at once) and is shown with an
// Undo toast (shell/look-watch.js: "Your look changed on another device").

import { registerBlobs, registerSync } from "../sync.js";
import * as rules from "./look-rules.js";

export const LOOK_KIND = "look";
export const IMAGE_KIND = "look-image";
const IN_USE = "in-use";
const THEME_KEY = /^t:([a-z0-9]{8,32})$/;
const BASE_ID = /^[a-z0-9-]{1,40}$/;
const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif", "image/svg+xml": "svg" };
const TYPE = Object.fromEntries(Object.entries(EXT).map(([type, ext]) => [ext, type]));
export const IMAGE_NAME = /^([0-9a-f]{64})\.(png|jpg|webp|gif|avif|svg)$/;
const STAMP_KEY = "lx.look-account.v1";

const isTime = (n) => Number.isInteger(n) && n >= 0 && n <= 8.64e15;
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** A theme's content as the app's check leaves it, or null when the check changes anything (something unsafe or malformed in it). */
export function checkedContent(look) {
  if (!look || typeof look !== "object" || Array.isArray(look)) return null;
  const { look: checked, notes } = rules.checkLook({ ...look, theme: null });
  if (notes.length) return null;
  const { theme: _theme, ...content } = checked;
  return sameJson(sortKeys(content), sortKeys(look)) ? content : null;
}
const sortKeys = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])])) : o);

/** The picture's file name: its hash and its type's extension (null for a type a look can't have). */
export const imageName = (meta) => (meta && /^[0-9a-f]{64}$/.test(meta.hash ?? "") && EXT[meta.type] ? `${meta.hash}.${EXT[meta.type]}` : null);

/**
 * The look's sync kind and picture kind, over a theme engine (theme.js in the app; a stand-in in the tests): { entries(), entry(id),
 * put(entry), synced(), inUse() → { theme, base }, use({ theme, base }) (guarded; throws when it can't), onChange(fn(kind)),
 * hasImage(hash), image(hash), storeImage(hash, blob), imagesArrived(), sha256(blob) }, and a stamp store ({ get(), set(stamp) }) for
 * when the theme in use was chosen here.
 */
export function lookKinds(engine, stamps) {
  let applying = false;
  let onChange = () => {};

  // When the theme in use was chosen: kept with the choice, so a choice made elsewhere (or never made here) is told apart. A choice from
  // elsewhere that this device's guard undid keeps what it shows instead (shown): the account's choice stays as it is, and this device
  // neither sends its own look back over it nor tries it again, until someone chooses anew.
  const stamp = () => {
    const now = engine.inUse();
    const kept = stamps.get();
    const same = (x) => x && x.theme === now.theme && x.base === now.base;
    if (kept && isTime(kept.at) && (same(kept) || same(kept.shown))) return kept;
    // Changed here since (and not by a sync, which stamps its own): chosen now. Never chosen here: 0, so the account's wins.
    const fresh = { ...now, at: kept ? Date.now() : 0 };
    stamps.set(fresh);
    return fresh;
  };

  engine.onChange((kind) => {
    if (applying || kind === "library-sync" || kind === "remote" || kind === "other-tab") return;
    stamp();
    onChange();
  });

  const look = {
    id: LOOK_KIND,
    label: "Your look",
    icon: "palette",
    counted: (n) => `${n} ${n === 1 ? "theme" : "themes"}`,
    counts: (key) => key !== IN_USE,
    records() {
      const out = {};
      for (const entry of engine.entries()) {
        if (!rules.THEME_ID.test(entry.id ?? "")) continue;
        out[`t:${entry.id}`] = { at: entry.updatedAt, value: { look: entry.look, createdAt: entry.createdAt, deleted: Boolean(entry.deleted) } };
      }
      const chosen = stamp();
      out[IN_USE] = { at: chosen.at, value: { theme: chosen.theme, base: chosen.base } };
      return out;
    },
    check(record, key) {
      if (record.gone || !record.value || typeof record.value !== "object") return false;
      const value = record.value;
      if (key === IN_USE) {
        const keys = Object.keys(value).sort().join(",");
        return keys === "base,theme" && (value.theme === null || rules.THEME_ID.test(value.theme ?? "")) && BASE_ID.test(value.base ?? "");
      }
      if (!THEME_KEY.test(key)) return false;
      const keys = Object.keys(value).sort().join(",");
      return keys === "createdAt,deleted,look" && isTime(value.createdAt) && typeof value.deleted === "boolean" && checkedContent(value.look) !== null;
    },
    async apply(newer) {
      const turnedDown = [];
      applying = true;
      try {
        // Themes first, so a choice of one that arrived with it finds it.
        let library = false;
        let current = null;
        let choice = null; // the choice from elsewhere being shown, if it's one
        const came = new Map(); // theme id → its entry as it came
        for (const [key, record] of Object.entries(newer)) {
          const id = THEME_KEY.exec(key)?.[1];
          if (!id) continue;
          const content = checkedContent(record.value.look);
          const before = engine.entry(id);
          const entry = { rev: 0, synced: null, syncedDeleted: false, account: null, createdBy: "device", ...before, id, look: content, deleted: record.value.deleted, createdAt: record.value.createdAt, updatedAt: record.at };
          engine.put(entry);
          came.set(id, entry);
          library = true;
          // The theme in use changed elsewhere: shown here too.
          const now = engine.inUse();
          if (now.theme === id && !record.value.deleted && !(before && sameJson(sortKeys(before.look), sortKeys(content)))) current = { theme: id, base: content.base };
        }
        if (library) engine.synced();
        const chosen = newer[IN_USE];
        if (chosen) {
          const { theme, base } = chosen.value;
          const known = theme === null || (engine.entry(theme) && !engine.entry(theme).deleted);
          if (!known) turnedDown.push(IN_USE);
          else {
            const now = engine.inUse();
            if (now.theme !== theme || now.base !== base) current = choice = { theme, base };
            stamps.set({ theme, base, at: chosen.at });
          }
        }
        if (current) {
          try {
            await engine.use(current);
          } catch {
            // Undone by the guard (it broke the page here) or unknown here: this device keeps what it had, and says so (theme.js). Its own
            // look goes nowhere: a choice keeps the account's, with what shows here beside it (stamp); an edited theme keeps its content as it
            // came (the guard's undo wrote this page's look into it).
            if (choice) stamps.set({ ...stamps.get(), shown: engine.inUse() });
            else if (came.has(current.theme)) engine.put(came.get(current.theme));
          }
        }
      } finally {
        applying = false;
      }
      return turnedDown;
    },
    onChange: (fn) => {
      onChange = fn;
    },
  };

  const wantedImages = () => {
    const names = new Set();
    for (const entry of engine.entries()) {
      if (entry.deleted) continue;
      for (const meta of Object.values(entry.look?.images ?? {})) {
        const name = imageName(meta);
        if (name) names.add(name);
      }
    }
    return [...names];
  };
  const parts = (name) => {
    const m = IMAGE_NAME.exec(name);
    return m ? { hash: m[1], type: TYPE[m[2]] } : null;
  };
  // Which wanted pictures this device has, learned again before each sync (sync.js asks has() as it goes, and waits for nothing there).
  const here = new Set();
  const images = {
    id: IMAGE_KIND,
    names: IMAGE_NAME,
    maxBytes: rules.LOOK_LIMITS.imageBytes,
    async refresh() {
      here.clear();
      for (const name of wantedImages()) if (await engine.hasImage(parts(name).hash)) here.add(name);
    },
    wanted: wantedImages,
    has: (name) => here.has(name),
    read: (name) => engine.image(parts(name).hash),
    async check(name, blob) {
      const p = parts(name);
      return Boolean(p && blob && blob.size > 0 && blob.size <= rules.LOOK_LIMITS.imageBytes && (await engine.sha256(blob)) === p.hash);
    },
    async keep(name, blob) {
      const p = parts(name);
      try {
        await engine.storeImage(p.hash, blob.type === p.type ? blob : new Blob([blob], { type: p.type }));
      } catch {
        return false;
      }
      here.add(name);
      engine.imagesArrived();
      return true;
    },
  };
  return { look, images };
}

/** The look's kinds over the app's own theme engine, registered with sync.js (once; call after initTheme). */
export async function startLookAccount() {
  const theme = await import("./theme.js");
  const { sha256Hex } = await import("./hash.js");
  const stamps = {
    get() {
      try {
        return JSON.parse(localStorage.getItem(STAMP_KEY) ?? "null");
      } catch {
        return null;
      }
    },
    set(value) {
      try {
        localStorage.setItem(STAMP_KEY, JSON.stringify(value));
      } catch {}
    },
  };
  const engine = {
    entries: () => theme.libraryEntries(),
    entry: (id) => theme.libraryEntry(id),
    put: (entry) => theme.putLibraryEntry(entry),
    synced: () => theme.librarySynced(),
    inUse: () => {
      const now = theme.themeInUse();
      return { theme: now.kind === "yours" ? now.id : null, base: now.kind === "yours" ? theme.getSettings().theme : now.id };
    },
    // One of yours as a look from elsewhere (its toast says so); a built-in one by switching to it, as Settings does.
    use: ({ theme: id, base }) => (id ? theme.applyRemoteLook({ ...theme.libraryEntry(id).look, theme: id }, "another device") : theme.useTheme(base)),
    onChange: (fn) => theme.onChange((_, change) => fn(change?.kind)),
    hasImage: (hash) => theme.hasImage(hash),
    image: (hash) => theme.getImageBlob(hash),
    storeImage: (hash, blob) => theme.storeImage(hash, blob),
    imagesArrived: () => theme.refreshImages(),
    sha256: async (blob) => sha256Hex(await blob.arrayBuffer()),
  };
  const { look, images } = lookKinds(engine, stamps);
  registerSync(look);
  registerBlobs(images);
}

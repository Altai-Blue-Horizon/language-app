// Word pictures: ARASAAC's pictograms (study/pictograms.js), for the words and fixed phrases the language's list names. Each is an image fetched
// when first asked for, then kept on the device, the way recordings are: not in the shell, not through the service worker, under a name
// carrying its hash, so a changed one replaces it. (Lexicommons' own drawings are parked: parked/word-drawings.)

import { keepClips } from "./keep-clips.js";
import { setPictures } from "./lesson.js";
import { PICTOGRAM_LANGUAGES, pictogramListUrl, pictogramUrl, pictogramsOf, readPictograms } from "./pictograms.js";

/** Where the pictures are kept on this device. */
export const PICTURES = "lx-pictures-v1";
/** How long a list may take before the kept copy is used. */
const LIST_WAIT = 3000;
/** The most a language's pictures may take on the device. */
const BUDGET = 10_000_000;
/** Pictures per idle turn, fetched one at a time. */
const KEEP_BATCH = 4;

const openCache = async () => {
  try {
    return (await globalThis.caches?.open(PICTURES)) ?? null;
  } catch {
    return null;
  }
};

// ---------- which picture a word has ----------
const lists = new Map(); // language -> Promise<its list | null>
let pictograms = null; // the language being learned's, once it's in
let language = null; // the language last asked for: the one being learned

/** Gives a language its list (readPictograms's: { language, files, units }) in place of fetching it: for the tests that study a made-up one. */
export const givePictures = (code, list) => void lists.set(code, Promise.resolve(list));

async function fetchList(code) {
  if (!PICTOGRAM_LANGUAGES.includes(code)) return null;
  const url = pictogramListUrl(code);
  const cache = await openCache();
  let data = null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(LIST_WAIT) });
    if (!response.ok) throw new Error(String(response.status));
    await cache?.put(url, response.clone()).catch(() => {});
    data = await response.json();
  } catch {
    data = await (await cache?.match(url))?.json().catch(() => null);
    if (!data) lists.delete(code); // Nothing yet: try again next time.
  }
  return readPictograms(data, code);
}

/** Gets a language's pictures list, for picturesOf. True once it's in, false when the language has none or it can't be had now. Never rejects. */
export function loadWordPictures(code) {
  language = code;
  if (!lists.has(code)) lists.set(code, fetchList(code));
  return lists.get(code).then((list) => {
    if (language === code) pictograms = list;
    return Boolean(list);
  });
}

/**
 * A word's or phrase's pictures (its unit: w:<lemma>, c:<phrase>), as a lesson's thing holds them: { picture } may be the question, { cardPicture }
 * goes on its card and beside its English only, {} has none. Synchronous.
 */
export const picturesOf = (unit) => pictogramsOf(pictograms, unit) ?? {};

// ---------- drawing one ----------

/** A picture, from the device or the network, as an image of what's kept (an address of its own would need the network). */
async function fetchPicture(url) {
  const cache = await openCache();
  let kept = await cache?.match(url);
  if (!kept) {
    kept = await fetch(url);
    if (!kept.ok) return null;
    await cache?.put(url, kept.clone()).catch(() => {});
  }
  const img = document.createElement("img");
  img.alt = "";
  img.className = "lx-pictogram";
  img.src = URL.createObjectURL(new Blob([await kept.arrayBuffer()], { type: "image/png" }));
  await img.decode();
  return img;
}

const images = new Map(); // id -> Promise<HTMLImageElement | null>
const ready = new Map(); // id -> the image, once it's in
function imageOf(id) {
  if (!images.has(id)) {
    const url = pictogramUrl(pictograms, id);
    const loading = url ? fetchPicture(url).catch(() => null) : Promise.resolve(null);
    images.set(id, loading);
    // A failure isn't final: the next question tries again.
    loading.then((img) => (img ? ready.set(id, img) : images.delete(id)));
  }
  return images.get(id);
}

/**
 * Gets every picture ready, so they can appear together. True only if all of them are: a question that can't have all
 * its pictures doesn't appear. Never rejects.
 */
export async function loadPictures(ids) {
  return (await Promise.all(ids.map(imageOf))).every(Boolean);
}

/** A picture, on its tile, sized by what holds it, for an id loadPictures has got ready (an empty tile before that). The words beside it say what it shows. */
export function pictureNode(id) {
  const node = document.createElement("span");
  node.dataset.part = "picture";
  const img = ready.get(id)?.cloneNode();
  if (img) node.append(img);
  return node;
}

// ---------- offline ----------

let keeping = null;
/**
 * Keeps every picture of a language on this device, in the background (after a sync, as recordings are), so they're there
 * offline even before they've been seen. None while the device asks to save data. Drops what a changed one replaced.
 */
export function keepPicturesForOffline(code) {
  if (keeping) return keeping;
  const controller = new AbortController();
  const stop = () => controller.abort();
  globalThis.addEventListener?.("hashchange", stop);
  globalThis.addEventListener?.("pagehide", stop);
  return (keeping = keepNow(code, controller.signal).finally(() => {
    globalThis.removeEventListener?.("hashchange", stop);
    globalThis.removeEventListener?.("pagehide", stop);
    keeping = null;
  }));
}
async function keepNow(code, signal) {
  const page = globalThis.location?.href;
  const stop = () => signal.aborted || globalThis.location?.href !== page;
  const cache = await openCache();
  if (!cache) return { kept: 0, already: 0, bytes: 0, stoppedBy: "no cache" };
  await loadWordPictures(code);
  const here = (await Promise.all([...lists.values()])).filter(Boolean);
  const urlsOf = (list) => [...list.files.keys()].map((id) => pictogramUrl(list, `ara-${id}`));
  // What's kept and still used: each list that has come, and the pictures it names.
  const current = new Set(here.flatMap((list) => [pictogramListUrl(list.language), ...urlsOf(list)]));
  for (const request of await cache.keys()) {
    const { pathname, search } = new URL(request.url);
    if (!current.has(pathname + search)) await cache.delete(request);
  }
  const urls = here.filter((list) => list.language === code).flatMap(urlsOf);
  // A whole language can have hundreds of pictures: leave room for the page, and stop when it changes.
  let fetched = 0;
  const fetcher = async (url, options) => {
    if (fetched % KEEP_BATCH === 0 && !stop()) await new Promise((resolve) => {
      const idle = typeof globalThis.requestIdleCallback === "function";
      const done = () => {
        signal.removeEventListener("abort", cancel);
        resolve();
      };
      const cancel = () => {
        if (idle) globalThis.cancelIdleCallback?.(pending);
        else clearTimeout(pending);
        done();
      };
      const pending = idle ? globalThis.requestIdleCallback(done) : setTimeout(done, 100);
      signal.addEventListener("abort", cancel, { once: true });
    });
    if (stop()) throw new Error("stopped");
    fetched++;
    return fetch(url, { ...options, signal });
  };
  const result = await keepClips(urls, { cache, fetcher, budget: BUDGET, saveData: Boolean(globalThis.navigator?.connection?.saveData), stop });
  return stop() ? { ...result, stoppedBy: "stopped" } : result;
}

// ---------- what a lesson's plan asks ----------
// The plan decides synchronously whether a question has its pictures: yes once the list is in and names them; until then, words.
setPictures((id) => Boolean(pictogramUrl(pictograms, id)));

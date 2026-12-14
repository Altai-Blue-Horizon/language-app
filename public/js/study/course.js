// The courses on this device (study/course-bundle.js): for each language, the course file the library's catalog names (courses.<lang>),
// kept so the Learn map works offline. syncCourse fetches it when the catalog names a version this device doesn't have, checks that its
// content is that version and that it passes checkCourseFile against the packs here, and keeps it (localStorage "lx.course.v1":
// { <lang>: { version, text } }); one that fails is not kept, and the course kept before stays. A catalog that names no course for a
// language takes its kept one away (the device follows the library). courseFor checks a kept course again before it's used, against the
// packs it's handed (storage can be changed under it, and a pack can change), so nothing reaches the map unchecked. Another tab's sync
// reaches this one through the storage event (onCourseChange).
//
//   syncCourse(catalogue, lang, packs, { fetchText }) → { changed, problems } (async; packs: { id: pack }, those of the language here)
//   courseFor(lang, packs) → { language, plan, places, map } or null
//   keptCourseVersion(lang) → the version kept, or null
//   onCourseChange(fn) → an unsubscribe

import { checkCourseFile, courseUrl, courseVersion } from "./course-bundle.js";

const KEY = "lx.course.v1";
const listeners = new Set();
const checked = new Map(); // lang → { text, packs, course }: courseFor's last answer, for the same kept text and packs

function readKept() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {}
  return {};
}

function writeKept(kept) {
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
    return true;
  } catch {
    return false;
  }
}

const tell = (lang) => {
  checked.delete(lang);
  for (const fn of listeners) fn(lang);
};

const fetchFromLibrary = async (url) => {
  const response = await fetch(url, { credentials: "same-origin" });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.text();
};

/** Brings a language's course in line with the catalog; see the top of this file. */
export async function syncCourse(catalogue, lang, packs, { fetchText = fetchFromLibrary } = {}) {
  const entry = catalogue?.courses?.[lang];
  const kept = readKept();
  if (!entry) {
    if (!kept[lang]) return { changed: false, problems: [] };
    delete kept[lang];
    writeKept(kept);
    tell(lang);
    return { changed: true, problems: [] };
  }
  if (kept[lang]?.version === entry.version) return { changed: false, problems: [] };
  const problem = (message) => ({ changed: false, problems: [{ kind: "course", language: lang, message }] });
  let text;
  try {
    text = await fetchText(courseUrl(lang, entry.version));
  } catch (error) {
    return problem(`The course couldn't be fetched: ${error.message}`);
  }
  if ((await courseVersion(text)) !== entry.version) return problem(`The course file isn't version ${entry.version}.`);
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return problem("The course file isn't JSON.");
  }
  const { course, errors } = checkCourseFile(raw, { packs });
  if (!course || course.language !== lang) return problem(`The course is refused: ${errors.slice(0, 3).map((e) => `${e.at}: ${e.message}`).join("; ") || `it is for ${course?.language}`}`);
  const now = readKept();
  now[lang] = { version: entry.version, text };
  if (!writeKept(now)) return problem("The course couldn't be kept on this device.");
  tell(lang);
  return { changed: true, problems: [] };
}

/** A language's kept course, checked against these packs, or null; see the top of this file. */
export function courseFor(lang, packs) {
  const entry = readKept()[lang];
  if (!entry || typeof entry.text !== "string" || typeof entry.version !== "string") return null;
  const last = checked.get(lang);
  if (last && last.text === entry.text && last.packs === packs) return last.course;
  let course = null;
  try {
    const result = checkCourseFile(JSON.parse(entry.text), { packs });
    if (result.course?.language === lang) course = result.course;
  } catch {}
  checked.set(lang, { text: entry.text, packs, course });
  return course;
}

/** The version of a language's kept course, or null. */
export const keptCourseVersion = (lang) => readKept()[lang]?.version ?? null;

/** Calls fn(lang) when a language's kept course changes, here or in another tab; returns an unsubscribe. */
export function onCourseChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== KEY) return;
    const langsOf = (text) => {
      try {
        return Object.keys(JSON.parse(text ?? "{}") ?? {});
      } catch {
        return [];
      }
    };
    const langs = new Set([...langsOf(event.oldValue), ...langsOf(event.newValue)]);
    for (const lang of langs) tell(lang);
  });
}

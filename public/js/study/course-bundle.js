// A course as the library serves it and a device keeps it: one file with everything the Learn map needs about a language's course,
// its plan (course-plan.js), its map's places and its map's outline (map-outline.js), named by its content like a pack. Pure (no DOM,
// no storage): the build writes it, a device checks it as it arrives and again before it's used, and the tests use the same code.
//
// A course file (format abh-course-file, version 1): { format, v, language, plan, places, map }, written by courseText (one order of
// fields, so the same course is always the same bytes). Its version is the first 12 hex of the sha256 of that text, its key in the
// library courses/<lang>/<version>.json, and the catalog names it: catalogue.courses[<lang>] = { version, url }.
//
//   courseText(course) → the file's text; courseVersion(text) → its version (async)
//   courseKey(lang, version), courseUrl(lang, version) → where it is in the library
//   checkCourseFile(raw, { packs }) → { course: { language, plan, places, map }, errors }: the file's shape, then its places
//     (checkPlaces), its outline with every place on land (checkMap), and its plan against those places and the packs (checkCourse).
//     packs: the packs its stops are in ({ id: pack }); a course whose packs aren't all here is refused, and is used once they are.
//   courseCatalogueProblems(catalogue) → the catalog's courses entries that aren't well formed, as messages

import { checkCourse, checkPlaces } from "./course-plan.js";
import { checkMap } from "./map-outline.js";

export const COURSE_FILE_FORMAT = "abh-course-file";
export const COURSE_FILE_VERSION = 1;
const LANG = /^[a-z]{2,3}(?:-[a-z0-9]+)*$/;
const VERSION = /^[0-9a-f]{12}$/;

export const courseKey = (lang, version) => `courses/${lang}/${version}.json`;
export const courseUrl = (lang, version) => `/library/${courseKey(lang, version)}`;

/** The file's text: its fields in one order. */
export function courseText({ language, plan, places, map }) {
  return JSON.stringify({ format: COURSE_FILE_FORMAT, v: COURSE_FILE_VERSION, language, plan, places, map });
}

/** A course file's version: the first 12 hex of the sha256 of its text as UTF-8. */
export async function courseVersion(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 12);
}

/** { course, errors } for a course file; see the top of this file. */
export function checkCourseFile(raw, { packs = {} } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { course: null, errors: [{ at: "", message: "A course file is an object." }] };
  if (raw.format !== COURSE_FILE_FORMAT || raw.v !== COURSE_FILE_VERSION) return { course: null, errors: [{ at: "format", message: `A course file is format ${COURSE_FILE_FORMAT}, version ${COURSE_FILE_VERSION}.` }] };
  if (typeof raw.language !== "string" || !LANG.test(raw.language)) return { course: null, errors: [{ at: "language", message: "A course file names its language." }] };
  const placesChecked = checkPlaces(raw.places);
  if (!placesChecked.places) return { course: null, errors: placesChecked.errors.map((e) => ({ at: `places.${e.at}`, message: e.message })) };
  const mapChecked = checkMap(raw.map, { places: placesChecked.places });
  if (!mapChecked.map) return { course: null, errors: mapChecked.errors.map((e) => ({ at: `map.${e.at}`, message: e.message })) };
  const planChecked = checkCourse(raw.plan, { places: placesChecked.places, packs });
  if (!planChecked.plan) return { course: null, errors: planChecked.errors.map((e) => ({ at: `plan.${e.at}`, message: e.message })) };
  if (planChecked.plan.language !== raw.language) return { course: null, errors: [{ at: "plan.language", message: `The plan is for ${planChecked.plan.language}, the file for ${raw.language}.` }] };
  return { course: { language: raw.language, plan: planChecked.plan, places: placesChecked.places, map: mapChecked.map }, errors: [] };
}

/** The catalog's courses entries that aren't well formed, as messages. */
export function courseCatalogueProblems(catalogue) {
  if (catalogue?.courses === undefined) return [];
  if (!catalogue.courses || typeof catalogue.courses !== "object" || Array.isArray(catalogue.courses)) return ["courses is an object of languages."];
  const problems = [];
  for (const [lang, entry] of Object.entries(catalogue.courses)) {
    if (!LANG.test(lang)) problems.push(`courses: ${JSON.stringify(lang)} isn't a language code.`);
    else if (!entry || !VERSION.test(entry.version ?? "") || entry.url !== courseUrl(lang, entry.version)) problems.push(`courses.${lang} is { version, url }, its url ${courseUrl(lang, "<version>")}.`);
  }
  return problems;
}

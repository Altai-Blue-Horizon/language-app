// The app's library (/library/ on the server): the courses library/ours.json lists, and what they use, with the same checks a
// device runs on them (study/pack-format.js, study/pack-notes.js, lang/grammar.js). Adapted from Lexicommons' local seed
// (parked/server/scripts/local/seed.mjs buildSeed), with only our languages: the language picker offers a language only when
// the catalog has a pack for it (shell/welcome.js), so the app shows these and no other.
//
//   node scripts/build-library.mjs <out dir> [--live]   writes the files at their keys and catalogue.json; exit 0 = done
// --live refuses a pack still waiting for its review (ours.json awaitingReview; AGENTS.md, Content publishing): those go to staging only.
// A language's course plan (library/courses/<lang>.json, study/course-plan.js) is checked against its packs and its map's places
// (library/places/<map>.json) and its outline (library/maps/<map>.json, every place on land); a plan with an error stops the
// build, so it never reaches a server. One that passes is served as one course file (study/course-bundle.js: the plan, its places
// and its outline) at courses/<lang>/<version>.json, which the catalog names (courses.<lang>); a device keeps it (study/course.js).
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogueEntry, checkPack, defaultInstalled, packKey, packText, packVersion, withPackEntry } from "../public/js/study/pack-format.js";
import { checkNotes, notesCatalogueProblems, notesVersion, notesUrl, withNotesEntry, formsCatalogueProblems } from "../public/js/study/pack-notes.js";
import { checkCourse, checkPlaces } from "../public/js/study/course-plan.js";
import { checkCourseFile, courseCatalogueProblems, courseKey, courseText, courseUrl, courseVersion } from "../public/js/study/course-bundle.js";
import { checkMap } from "../public/js/study/map-outline.js";
import { checkGrammar, checkGrammarMore, grammarCatalogueProblems, grammarEntry, grammarKey, grammarVersion, keepsEveryId, moreRef, seedGrammar, useGrammar, withGrammarEntry } from "../public/js/lang/grammar.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/**
 * { files: [{ key, path } | { key, text }], catalogue, packs: { id: version } } for the courses `ours` lists (default: library/ours.json).
 * Also courses: { lang: plan } for the languages with a course plan, each served as one course file (study/course-bundle.js) the catalog names.
 * Throws on anything a device would refuse, on a course plan that fails its checks, on a pack or language ours.json names that isn't there, and (live) on a pack that still
 * is waiting for its review.
 */
export async function buildLibrary({ live = false, ours = JSON.parse(readFileSync(join(ROOT, "library/ours.json"), "utf8")), coursesDir = join(ROOT, "library/courses") } = {}) {
  const seed = JSON.parse(readFileSync(join(ROOT, "library/catalogue-seed.json"), "utf8"));
  const files = [];
  const fromLibrary = (url) => {
    const key = url.replace(/^\/library\//, "");
    files.push({ key, path: join(ROOT, "library", key) });
    return readFileSync(join(ROOT, "library", key));
  };
  let catalogue = { format: "lexicommons-catalogue", v: 1, books: [], lists: {} };
  const languages = Object.keys(ours.languages);
  const unchecked = new Set(ours.awaitingReview ?? []);

  // Each language's shared grammar first, so a pack using a later revision's pattern passes.
  for (const lang of languages) {
    const entry = seed.grammar?.[lang];
    if (!entry) continue;
    const checked = checkGrammar(JSON.parse(fromLibrary(entry.url).toString("utf8")));
    if (!checked.grammar) throw new Error(`${lang}'s grammar is refused: ${checked.errors.map((e) => e.message).join(" ")}`);
    if (!keepsEveryId(seedGrammar(lang), checked.grammar)) throw new Error(`${lang}'s grammar leaves out patterns the app has.`);
    const version = await grammarVersion(checked.grammar);
    if (version !== entry.version || grammarKey(lang, version) !== entry.url.replace(/^\/library\//, "")) throw new Error(`${lang}'s grammar isn't version ${entry.version}.`);
    useGrammar(checked.grammar, version);
    let more;
    if (entry.more) {
      const bytes = fromLibrary(entry.more.url);
      const kept = checkGrammarMore(JSON.parse(bytes.toString("utf8")), checked.grammar);
      if (!kept.more) throw new Error(`${lang}'s longer grammar is refused: ${kept.errors.map((e) => e.message).join(" ")}`);
      if (sha256(Buffer.from(JSON.stringify(kept.more))).slice(0, 12) !== entry.more.version || moreRef(lang, entry.more.version).url !== entry.more.url) throw new Error(`${lang}'s longer grammar isn't version ${entry.more.version}.`);
      more = entry.more;
    }
    catalogue = withGrammarEntry(catalogue, lang, grammarEntry(checked.grammar, version, more));
  }

  // The packs, in ours.json's order per language, each checked against the ones before it as a device checks them.
  const parsed = new Map();
  const fetchPack = async (ref) => parsed.get(`${ref.id}@${ref.version}`) ?? null;
  const packs = {};
  for (const lang of languages) {
    for (const id of ours.languages[lang]) {
      if (live && unchecked.has(id)) throw new Error(`${id} is still waiting for its review: it may go to staging only.`);
      const raw = JSON.parse(readFileSync(join(ROOT, "packs", `${id}.json`), "utf8"));
      if (raw.id !== id || raw.language !== lang) throw new Error(`packs/${id}.json is ${raw.id} in ${raw.language}, not ${id} in ${lang}.`);
      const installed = await defaultInstalled(catalogue, lang, fetchPack, id);
      const { pack, errors } = checkPack(raw, { installed });
      if (!pack) throw new Error(`${id} is refused: ${errors.slice(0, 3).map((e) => `${e.at}: ${e.message}`).join("; ")}`);
      const version = await packVersion(pack);
      parsed.set(`${id}@${version}`, pack);
      files.push({ key: packKey(id, version), text: packText(pack) });
      packs[id] = version;
      catalogue = withPackEntry(catalogue, lang, catalogueEntry(pack, version));
      // Its notes, when the library has them, checked against the pack itself.
      const notes = seed.notes?.[id];
      if (notes) {
        const checked = checkNotes(JSON.parse(fromLibrary(notes.url).toString("utf8")), pack);
        if (!checked.notes || checked.notes.pack !== id) throw new Error(`${id}'s notes are refused: ${checked.errors.map((e) => e.message).join(" ")}`);
        const v = await notesVersion(checked.notes);
        if (v !== notes.version || notesUrl(id, v) !== notes.url) throw new Error(`${id}'s notes aren't version ${notes.version}.`);
        catalogue = withNotesEntry(catalogue, id, { version: v, url: notes.url, sentences: Object.keys(checked.notes.items).length });
      }
    }
  }

  // Each language's course plan, when it has one, against its packs and its map.
  const courses = {};
  for (const lang of languages) {
    let raw;
    try {
      raw = JSON.parse(readFileSync(join(coursesDir, `${lang}.json`), "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw new Error(`library/courses/${lang}.json can't be read: ${error.message}`);
    }
    const placesFile = join(ROOT, "library/places", `${raw.map}.json`);
    let placesRaw;
    try {
      placesRaw = JSON.parse(readFileSync(placesFile, "utf8"));
    } catch {
      throw new Error(`${lang}'s course plan uses the map ${raw.map}, but library/places/${raw.map}.json isn't there.`);
    }
    const checkedPlaces = checkPlaces(placesRaw);
    if (!checkedPlaces.places) throw new Error(`library/places/${raw.map}.json is refused: ${checkedPlaces.errors.map((e) => `${e.at}: ${e.message}`).join("; ")}`);
    let mapRaw;
    try {
      mapRaw = JSON.parse(readFileSync(join(ROOT, "library/maps", `${raw.map}.json`), "utf8"));
    } catch {
      throw new Error(`${lang}'s course plan uses the map ${raw.map}, but library/maps/${raw.map}.json isn't there (scripts/build-map.mjs draws it).`);
    }
    const checkedMap = checkMap(mapRaw, { places: checkedPlaces.places });
    if (!checkedMap.map) throw new Error(`library/maps/${raw.map}.json is refused: ${checkedMap.errors.map((e) => `${e.at}: ${e.message}`).join("; ")}`);
    const packsHere = Object.fromEntries(ours.languages[lang].map((id) => [id, parsed.get(`${id}@${packs[id]}`)]));
    const { plan, errors } = checkCourse(raw, { places: checkedPlaces.places, packs: packsHere });
    if (!plan || raw.language !== lang) throw new Error(`${lang}'s course plan is refused: ${errors.slice(0, 5).map((e) => `${e.at}: ${e.message}`).join("; ") || `it is for ${raw.language}`}`);
    courses[lang] = plan;
    // Served as one file, as a device checks it (study/course-bundle.js): the plan, its places and its outline, named by its content.
    const text = courseText({ language: lang, plan: raw, places: placesRaw, map: mapRaw });
    const served = checkCourseFile(JSON.parse(text), { packs: packsHere });
    if (!served.course) throw new Error(`${lang}'s course file would be refused on a device: ${served.errors.slice(0, 3).map((e) => `${e.at}: ${e.message}`).join("; ")}`);
    const version = await courseVersion(text);
    files.push({ key: courseKey(lang, version), text });
    catalogue = { ...catalogue, courses: { ...(catalogue.courses ?? {}), [lang]: { version, url: courseUrl(lang, version) } } };
  }

  const problems = [...courseCatalogueProblems(catalogue), ...grammarCatalogueProblems(catalogue), ...notesCatalogueProblems(catalogue), ...formsCatalogueProblems(catalogue)];
  if (problems.length) throw new Error(`The catalog isn't valid:\n  ${problems.join("\n  ")}`);
  files.push({ key: "catalogue.json", text: JSON.stringify(catalogue) });
  return { files: [...new Map(files.map((file) => [file.key, file])).values()], catalogue, packs, courses };
}

/** Writes the library into `out`, each file at its key. */
export async function writeLibrary(out, options) {
  const built = await buildLibrary(options);
  for (const file of built.files) {
    const to = join(out, file.key);
    mkdirSync(dirname(to), { recursive: true });
    if (file.path) copyFileSync(file.path, to);
    else writeFileSync(to, file.text);
  }
  return built;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  if (!out || out.startsWith("--")) {
    console.error("Usage: node scripts/build-library.mjs <out dir> [--live]");
    process.exit(2);
  }
  try {
    const built = await writeLibrary(out, { live: process.argv.includes("--live") });
    console.log(`Library: ${Object.keys(built.catalogue.packs).join(", ")}; packs ${Object.entries(built.packs).map(([id, v]) => `${id}@${v}`).join(", ")}; ${built.files.length} files.`);
  } catch (error) {
    console.error(`build-library: ${error.message}`);
    process.exit(1);
  }
}

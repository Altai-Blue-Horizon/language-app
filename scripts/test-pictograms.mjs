// ARASAAC's pictograms (strategy, Pictures; Rafael, 15 Dec 2026), in Node: the list of each language (public/pictograms/<language>.json) and
// its files match, the credit is where the licence asks for it, every word and phrase of the units done so far has been looked at, and a
// lesson uses them as the list says: a picture that fits only one word may be the question; one for the card only never is.
//   node scripts/test-pictograms.mjs   (exit 0 = pass)
//   PLANT=file|credit|asked|unlooked|shared   a planted mistake, which must fail
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");
const DIR = join(ROOT, "public/pictograms");
const PLANT = process.env.PLANT;
const json = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
// The units of each course whose words and phrases all have their entry (a picture, or null: looked at, none fits): all of Italian's.
const DONE = { it: json("library/courses/it.json").units.map((unit) => unit.id) };

let failed = 0;
const check = (name, problems) => {
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}${problems.length ? `: ${problems.slice(0, 5).join("; ")}${problems.length > 5 ? ` (${problems.length})` : ""}` : ""}`);
  if (problems.length) failed++;
};

const { PICTOGRAM_LANGUAGES, pictogramUrl, pictogramsOf, readPictograms } = await import("../public/js/study/pictograms.js");
const raw = Object.fromEntries(readdirSync(DIR).filter((name) => name.endsWith(".json")).map((name) => [name.slice(0, -5), json(`public/pictograms/${name}`)]));
check("the app asks for exactly the languages that have a list", JSON.stringify(Object.keys(raw).sort()) === JSON.stringify([...PICTOGRAM_LANGUAGES].sort()) ? [] : [Object.keys(raw).join(", ")]);
if (PLANT === "file") raw.it.files[Object.keys(raw.it.files)[0]] = "0000000000";
if (PLANT === "unlooked") delete raw.it.units["c:ciao"];
if (PLANT === "shared") raw.it.units["w:vino"] = { id: raw.it.units["w:birra"].id };
if (PLANT === "asked") raw.it.units["c:grazie"] = { id: raw.it.units["c:grazie"].id };

// ---------- the files ----------
const named = new Set();
for (const [language, list] of Object.entries(raw)) {
  const read = readPictograms(list, language);
  check(`${language}: the list is one the app reads`, read ? [] : ["refused"]);
  const problems = [];
  for (const [id, hash] of Object.entries(list.files)) {
    named.add(`${id}.png`);
    const path = join(DIR, `${id}.png`);
    if (!existsSync(path)) { problems.push(`${id}: no file`); continue; }
    const bytes = readFileSync(path);
    if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") problems.push(`${id}: not a PNG`);
    else if (bytes.readUInt32BE(16) !== bytes.readUInt32BE(20) || bytes.readUInt32BE(16) < 250 || bytes.readUInt32BE(16) > 300) problems.push(`${id}: not a square of 250 to 300 pixels`);
    if (bytes.length > 30_000) problems.push(`${id}: ${bytes.length} bytes, 30,000 at most`);
    if (createHash("sha256").update(bytes).digest("hex").slice(0, 10) !== hash) problems.push(`${id}: its hash is stale (node scripts/stamp-pictograms.mjs)`);
  }
  check(`${language}: its ${Object.keys(list.files).length} files are there, as listed`, problems);
  const lost = Object.entries(list.units).filter(([unit, entry]) => entry !== null && !read?.units.get(unit));
  check(`${language}: every entry is read, its file listed`, lost.map(([unit]) => unit));
}
check("nothing else in the folder", readdirSync(DIR).filter((name) => !name.endsWith(".json") && !named.has(name)));

// ---------- the credit ----------
const notice = PLANT === "credit" ? "" : readFileSync(join(ROOT, "NOTICE"), "utf8");
const about = readFileSync(join(ROOT, "public/js/i18n/en/settings.js"), "utf8").split("\n").find((line) => line.includes('"settings.about.picturesSub"')) ?? "";
const CREDIT = [/Sergio Palao/, /ARASAAC/, /arasaac\.org/, /Government of Aragon/, /BY-NC-SA/];
check("NOTICE credits ARASAAC as its licence asks", CREDIT.filter((part) => !part.test(notice)).map(String));
check("so does Settings → About", [...CREDIT.filter((part) => !part.test(about)).map(String), ...(/picturesRow\(\)\]/.test(readFileSync(join(ROOT, "public/js/shell/settings.js"), "utf8")) ? [] : ["no row"])]);

// ---------- the units done so far ----------
for (const [language, units] of Object.entries(DONE)) {
  const course = json(`library/courses/${language}.json`);
  const missing = [];
  const known = new Set();
  for (const unit of course.units) {
    for (const stop of unit.path.filter((one) => one.lesson)) {
      const [packId, lessonId] = stop.lesson.split("/");
      const lesson = json(`packs/${packId}.json`).lessons.find((one) => one.id === lessonId);
      for (const key of [...(lesson.words ?? []).map((word) => `w:${word.lemma}`), ...(lesson.phrases ?? []).map((id) => `c:${id}`)]) {
        known.add(key);
        if (units.includes(unit.id) && !Object.hasOwn(raw[language].units, key)) missing.push(key);
      }
    }
  }
  check(`${language}: every word and phrase of ${units.join(" and ")} has been looked at`, missing);
  check(`${language}: the list names only what the course teaches`, Object.keys(raw[language].units).filter((key) => !known.has(key)));
}

// ---------- in a lesson ----------
// The app's own files, as the server would give them.
globalThis.fetch = async (url) => {
  const path = join(ROOT, "public", String(url).split("?")[0]);
  if (String(url) === "/pictograms/it.json") return new Response(JSON.stringify(raw.it));
  return existsSync(path) ? new Response(readFileSync(path)) : new Response("", { status: 404 });
};
globalThis.location = { href: "http://localhost/", origin: "http://localhost", hash: "" };
const { picturesOf } = await import("../public/js/study/pictures.js");
const { savePack } = await import("../public/js/study/packs.js");
const { sentenceUnits } = await import("../public/js/study/content.js");
const { lemmasOf } = await import("../public/js/study/new-words.js");
const { setLearning } = await import("../public/js/study/learning.js");
const { pathLessons, refreshPictures } = await import("../public/js/study/path.js");
const { planSession, studyOverview } = await import("../public/js/study/plan.js");
const { record } = await import("../public/js/study/progress.js");
const { finishedLesson } = await import("../public/js/study/done.js");
const { setStudySetting } = await import("../public/js/study/settings.js");
const saved = await savePack(json("packs/it-a1.json"));
if (!saved.ok) throw new Error(JSON.stringify(saved.errors?.slice(0, 2)));
setLearning("it");
await refreshPictures("it");
const cards = new Set(["w:io", "c:grazie", "c:ciao"]);
check("a picture that fits only its word may be the question; one that also fits another is for the card", [
  !picturesOf("w:casa").picture && "casa has no picture",
  ...[...cards].filter((unit) => picturesOf(unit).picture || !picturesOf(unit).cardPicture),
].filter(Boolean));
check("a word looked at with none that fits has none, even where Lexicommons drew one", Object.keys(picturesOf("w:essere", "coffee")).length ? ["essere has one"] : []);
check("a word the list doesn't name keeps Lexicommons' drawing", picturesOf("w:parolachenonesiste", "coffee").picture === "coffee" ? [] : [JSON.stringify(picturesOf("w:parolachenonesiste", "coffee"))]);
const askedBy = new Map();
for (const [unit, entry] of Object.entries(raw.it.units)) if (entry && !entry.card) askedBy.set(entry.id, [...(askedBy.get(entry.id) ?? []), unit]);
const sharers = Object.entries(raw.it.units).filter(([unit, entry]) => entry && askedBy.has(entry.id) && askedBy.get(entry.id)[0] !== unit);
check("a picture that may be the question belongs to one word only", sharers.map(([unit, entry]) => `${unit} and ${askedBy.get(entry.id)[0]}: ${entry.id}`));
check("a list that isn't one, or isn't this language's, is refused", [readPictograms(null, "it"), readPictograms({ ...raw.it, format: "x" }, "it"), readPictograms(raw.it, "kk")].filter(Boolean).map(() => "read"));
const list = readPictograms(raw.it, "it");
check("a picture not in the list has no address", pictogramUrl(list, "ara-1") === null && pictogramUrl(list, "../x") === null && pictogramsOf(list, "w:parolachenonesiste") === null ? [] : ["it has"]);

// A learner who gets everything right plays those units' lessons, session after session.
const asked = [];
const shown = new Set();
const ids = new Set(json("library/courses/it.json").units.filter((unit) => DONE.it.includes(unit.id)).flatMap((unit) => unit.path.filter((stop) => stop.lesson).map((stop) => stop.lesson)));
setStudySetting("session.size", "big");
let at = new Date(2026, 11, 14, 9).getTime();
const played = new Set();
for (let n = 0; n < 60 && ids.has(studyOverview(at).lesson?.id); n++) {
  const plan = planSession("lesson", undefined, at);
  played.add(plan.lesson.id);
  const rows = [];
  plan.steps.forEach((step, i) => {
    if (step.picture) shown.add(step.picture);
    if (step.kind === "see") for (const option of step.options) if (option.picture) asked.push([option.key, option.picture]);
    if (step.kind === "repeat-word") asked.push([step.unit, step.picture]);
    for (const concept of new Set([step.unit, ...(step.words ?? []).map((word) => `w:${word}`), ...(step.phrases ?? []).map((id) => `c:${id}`), ...(step.item ? [...sentenceUnits(step.item), ...lemmasOf(step.item).map((word) => `w:${word}`)] : [])].filter(Boolean)))
      rows.push({ concept, at: at + i * 1000, outcome: step.kind === "intro" ? "met" : "right", test: step.kind === "intro" ? "self" : "pick", skill: "read", activity: step.kind, ...(step.item ? { item: step.item.id } : {}) });
  });
  await record(rows);
  at += 600_000;
  finishedLesson(plan.lesson.id, at);
  at += 3_600_000;
}
check(`the learner played ${played.size} lessons, the new ones among them`, ["ciao", "buona-giornata", "avanti"].filter((id) => !played.has(`it-a1/${id}`)));
const cardIds = new Set(Object.values(json("public/pictograms/it.json").units).filter((entry) => entry?.card).map((entry) => `ara-${entry.id}`));
const askable = new Set(Object.values(json("public/pictograms/it.json").units).filter((entry) => entry && !entry.card).map((entry) => `ara-${entry.id}`));
check(`picture questions use ARASAAC's pictures (${asked.length} choices)`, asked.some(([, picture]) => askable.has(picture)) ? [] : ["none seen"]);
check("no card-only picture is ever a choice or what's asked", [...new Set(asked.filter(([, picture]) => cardIds.has(picture) && !askable.has(picture)).map((one) => one.join(" ")))]);
check(`card-only pictures are on the cards (${[...shown].filter((id) => cardIds.has(id)).length})`, [...shown].some((id) => cardIds.has(id)) ? [] : ["none seen"]);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

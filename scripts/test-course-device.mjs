// A course on a device (public/js/study/course.js, study/course-bundle.js), with the library as the build makes it (scripts/build-library.mjs)
// and Italian's real packs: the catalog names the course and its file is where it says, at that version; a device keeps it and has it
// offline; it fetches nothing it has already; a file whose content isn't its version, a plan that fails its checks, or a course whose packs
// aren't here is refused, and the course kept before stays; a catalog without a course takes the kept one away; a kept course changed in
// storage is never used; the catalog's courses entries are checked.
//   node scripts/test-course-device.mjs   (exit 0 = pass)
//   PLANT=version|check|follow runs it on a planted mistake in course.js (each must fail).
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeLibrary } from "./build-library.mjs";
import { checkPack } from "../public/js/study/pack-format.js";
import { courseCatalogueProblems, courseText, courseVersion } from "../public/js/study/course-bundle.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public/js/study/course.js");

// A device's storage.
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

const PLANTS = {
  version: ["if ((await courseVersion(text)) !== entry.version) return problem", "if (false) return problem"],
  check: ["if (!course || course.language !== lang) return problem(", "if (false) return problem("],
  follow: ["    delete kept[lang];\n    writeKept(kept);\n", ""],
};
async function load() {
  const plant = PLANTS[process.env.PLANT ?? ""];
  if (!plant) return import(pathToFileURL(FILE).href);
  const text = readFileSync(FILE, "utf8");
  if (!text.includes(plant[0])) throw new Error(`the plant ${process.env.PLANT} no longer matches course.js`);
  const copy = join(dirname(FILE), `.planted-${process.pid}.js`);
  writeFileSync(copy, text.replace(plant[0], plant[1]));
  try {
    return await import(pathToFileURL(copy).href);
  } finally {
    rmSync(copy, { force: true });
  }
}
const { courseFor, keptCourseVersion, syncCourse } = await load();

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const out = mkdtempSync(join(tmpdir(), "library-"));
try {
  const { catalogue } = await writeLibrary(out);
  const entry = catalogue.courses?.it;
  check("the catalog names Italian's course", Boolean(entry) && courseCatalogueProblems(catalogue).length === 0, JSON.stringify(catalogue.courses));
  const fromLibrary = (url) => readFileSync(join(out, url.replace(/^\/library\//, "")), "utf8");
  const text = fromLibrary(entry.url);
  check("its file is where the catalog says, at that version", (await courseVersion(text)) === entry.version);
  const packEntry = catalogue.packs.it.find((p) => p.id === "it-a1");
  const packs = { "it-a1": checkPack(JSON.parse(fromLibrary(packEntry.url))).pack };

  let fetched = [];
  const fetchText = async (url) => {
    fetched.push(url);
    return files.get(url) ?? fromLibrary(url);
  };
  const files = new Map();

  // Arriving, kept, offline.
  let result = await syncCourse(catalogue, "it", packs, { fetchText });
  check("a device takes the course the catalog names", result.changed && !result.problems.length && keptCourseVersion("it") === entry.version, JSON.stringify(result.problems));
  const course = courseFor("it", packs);
  check("and has it, checked: Roma's unit with its can-do and its stops as the plan has them, its place and the map's outline", course?.plan.units[0]?.id === "ciao" && course.plan.units[0].path.length === JSON.parse(readFileSync(new URL("../library/courses/it.json", import.meta.url), "utf8")).units[0].path.length && Boolean(course.places.roma) && Boolean(course.map), JSON.stringify(course?.plan.units.map((u) => u.id)));
  fetched = [];
  result = await syncCourse(catalogue, "it", packs, { fetchText: async () => { throw new Error("offline"); } });
  check("offline, the kept course stays and is used", !result.changed && !result.problems.length && courseFor("it", packs)?.plan.units[0].id === "ciao");
  await syncCourse(catalogue, "it", packs, { fetchText });
  check("it fetches nothing it already has", fetched.length === 0, fetched.join(", "));

  // Refused: the course kept before stays.
  const raw = JSON.parse(text);
  const newer = async (mutate) => {
    const copy = structuredClone(raw);
    mutate(copy);
    const t = courseText(copy);
    const version = await courseVersion(t);
    const url = `/library/courses/it/${version}.json`;
    files.set(url, t);
    return { cat: { ...catalogue, courses: { it: { version, url } } }, version, text: t, url };
  };
  const tampered = await newer((c) => (c.plan.units[0].title = "Changed"));
  files.set(tampered.url, tampered.text.replace("Changed", "Changed again"));
  result = await syncCourse(tampered.cat, "it", packs, { fetchText });
  check("a file whose content isn't its version is refused; the kept course stays", !result.changed && result.problems.length === 1 && keptCourseVersion("it") === entry.version, JSON.stringify(result.problems));
  const broken = await newer((c) => c.plan.units[0].path.pop());
  result = await syncCourse(broken.cat, "it", packs, { fetchText });
  check("a plan that fails its checks (no unit test at the end) is refused; the kept course stays", !result.changed && /refused/.test(result.problems[0]?.message ?? "") && keptCourseVersion("it") === entry.version, JSON.stringify(result.problems));
  const renamed = await newer((c) => (c.plan.units[0].title = "Ciao, Roma!"));
  result = await syncCourse(renamed.cat, "it", {}, { fetchText });
  check("a course whose packs aren't here is refused", !result.changed && result.problems.length === 1 && keptCourseVersion("it") === entry.version);
  check("and a kept course isn't used without its packs", courseFor("it", {}) === null);
  result = await syncCourse(renamed.cat, "it", packs, { fetchText });
  check("a new version that passes replaces the kept one", result.changed && keptCourseVersion("it") === renamed.version && courseFor("it", packs)?.plan.units[0].title === "Ciao, Roma!");

  // Storage changed under it.
  const kept = JSON.parse(store.get("lx.course.v1"));
  kept.it.text = kept.it.text.replace('"test":true', '"speed":true');
  store.set("lx.course.v1", JSON.stringify(kept));
  check("a kept course changed in storage is never used", courseFor("it", packs) === null);

  // The catalog drops it.
  result = await syncCourse({ ...catalogue, courses: {} }, "it", packs, { fetchText });
  check("a catalog without the course takes the kept one away", result.changed && keptCourseVersion("it") === null && courseFor("it", packs) === null);

  // The catalog's entries.
  check("a catalog entry with another url is a problem", courseCatalogueProblems({ courses: { it: { version: entry.version, url: "/elsewhere.json" } } }).length === 1);
  check("a catalog entry with a malformed version is a problem", courseCatalogueProblems({ courses: { it: { version: "nope", url: "/library/courses/it/nope.json" } } }).length === 1);
} finally {
  rmSync(out, { recursive: true, force: true });
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

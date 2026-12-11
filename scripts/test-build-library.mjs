// The app's library (scripts/build-library.mjs): it offers exactly the languages library/ours.json lists (the language picker shows a
// language only when the catalog has a pack for it), every pack it names is there and is the version its name says, the grammar and
// notes it names are there, and the live library refuses a pack that still needs its native-speaker check.
//   node scripts/test-build-library.mjs   (exit 0 = pass)
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildLibrary, writeLibrary } from "./build-library.mjs";
import { checkPack, packVersion } from "../public/js/study/pack-format.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const ours = JSON.parse(readFileSync(new URL("../library/ours.json", import.meta.url), "utf8"));

const out = mkdtempSync(join(tmpdir(), "library-"));
try {
  const { catalogue } = await writeLibrary(out);
  const offered = Object.keys(catalogue.packs).filter((code) => catalogue.packs[code].some((pack) => !pack.optIn)).sort();
  check("it offers exactly ours.json's languages", JSON.stringify(offered) === JSON.stringify(Object.keys(ours.languages).sort()), JSON.stringify(offered));
  for (const [lang, ids] of Object.entries(ours.languages)) {
    check(`${lang}: its packs, in ours.json's order`, JSON.stringify(catalogue.packs[lang].map((p) => p.id)) === JSON.stringify(ids), JSON.stringify(catalogue.packs[lang].map((p) => p.id)));
  }
  for (const entry of Object.values(catalogue.packs).flat()) {
    let text = null;
    try {
      text = readFileSync(join(out, entry.url.replace(/^\/library\//, "")), "utf8");
    } catch {}
    check(`${entry.id}: its file is where the catalog says`, text !== null, entry.url);
    if (text === null) continue;
    const { pack } = checkPack(JSON.parse(text));
    check(`${entry.id}: the file is version ${entry.version}`, pack && (await packVersion(pack)) === entry.version, "another version");
  }
  const named = [...Object.values(catalogue.grammar ?? {}).flatMap((g) => [g.url, g.more?.url]), ...Object.values(catalogue.notes ?? {}).map((n) => n.url)].filter(Boolean);
  const missing = named.filter((url) => {
    try {
      readFileSync(join(out, url.replace(/^\/library\//, "")));
      return false;
    } catch {
      return true;
    }
  });
  check("the grammar and notes it names are there", named.length > 0 && missing.length === 0, missing.join(", ") || "none named");
  check("the catalog itself is there", JSON.parse(readFileSync(join(out, "catalogue.json"), "utf8")).format === "lexicommons-catalogue");
} finally {
  rmSync(out, { recursive: true, force: true });
}

let refused = null;
try {
  await buildLibrary({ live: true, ours: { languages: { kk: ["starter-kk"] }, needsNativeCheck: ["starter-kk"] } });
} catch (error) {
  refused = error.message;
}
check("live: a pack still waiting for its native-speaker check is refused", /native-speaker check/.test(refused ?? ""), refused ?? "built");
// (No course plans for these made-up lists: a plan names the packs it uses, so it belongs to the real list.)
const noPlans = mkdtempSync(join(tmpdir(), "no-plans-"));
const checkedLive = await buildLibrary({ live: true, ours: { languages: { it: ["starter-it"] }, needsNativeCheck: ["starter-kk"] }, coursesDir: noPlans }).catch((error) => error);
check("live: checked packs go", !(checkedLive instanceof Error) && checkedLive.packs["starter-it"], String(checkedLive?.message ?? ""));
const wrong = await buildLibrary({ ours: { languages: { kk: ["starter-it"] } }, coursesDir: noPlans }).catch((error) => error.message);
check("a pack listed under another language is refused", /not starter-it in kk/.test(wrong ?? ""), String(wrong));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

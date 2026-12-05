// A pack's own patterns among many authors (../docs/design/grammar-as-data/README.md, phase 3): your AI's new ones kept
// as "<pack id>.<id>" (pack-authoring.js ownPatternIds: a create, an add, an update and an edit; items and after
// following; the shared grammar's ids and a pack's bare ids from before left as they are; one taken out by its bare
// name), the pack format taking them (and a copy keeping them), practice cards naming them; then `same`: a pack's own
// pattern that's the shared grammar's (checked against it), its sentences counting for the shared one in the view, and
// its evidence and the shared one's one unit (progress.js aliases), split again when the alias goes. Runs in Node:
// `node scripts/test-own-patterns.mjs` (exit 0 = pass).

import { clearProgress, record, setUnitAliases, studiedUnits, unitEvidence, unitState, canonicalUnit } from "../public/js/study/progress.js";
import { buildView, checkPack, isPatternId } from "../public/js/study/pack-format.js";
import { ownPatternIds } from "../public/js/study/pack-authoring.js";
import { checkCard } from "../public/js/practice/protocol.js";
import { LANGUAGES } from "../public/js/lang/index.js";
import { BUILT_IN } from "../public/js/packs/index.js";

let failed = 0;
let passed = 0;
async function test(name, fn) {
  await clearProgress();
  try {
    await fn();
    passed++;
    console.log(`ok    ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${error.message}`);
  }
}
const ok = (condition, message) => {
  if (!condition) throw new Error(message);
};
const eq = (a, b, what = "") => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what ? `${what}: ` : ""}expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};
const catalogue = LANGUAGES.nl.patterns;
const starter = BUILT_IN[0];
const T0 = Date.UTC(2026, 10, 2, 9);
const row = (concept, at, extra = {}) => ({ concept, at, lang: "nl", outcome: "right", test: "recall", skill: "read", activity: "test", item: "t", ...extra });
// A pack of the starter's first sentence, an example of the pattern given, with patterns of its own.
const packWith = (id, pattern, patterns) => ({ ...structuredClone(starter), id, name: `Check ${id}`, patterns, items: [{ ...structuredClone(starter.items[0]), concepts: [pattern] }] });




await test("a practice card may name a pack's own pattern; a malformed one is refused", () => {
  const card = { game: "match", patterns: ["travel.nadruk", "p:v2"], pairs: [["huis", "house"], ["boom", "tree"], ["kat", "cat"]] };
  eq(checkCard(card, "c1", "nl").item.concepts, ["travel.nadruk", "v2"]);
  let refused = null;
  try {
    checkCard({ ...card, patterns: ["Travel.x"] }, "c2", "nl");
  } catch (error) {
    refused = error.message;
  }
  ok(refused?.includes("isn't a pattern id"), String(refused));
});

await test("your AI's grade, and a question to it, may name a pack's own pattern", async () => {
  const { conceptId } = await import("../public/js/practice/protocol.js");
  eq(conceptId("p:travel.nadruk"), "p:travel.nadruk");
  let refused = null;
  try {
    conceptId("p:travel..x");
  } catch (error) {
    refused = error.message;
  }
  ok(refused?.includes("isn't a concept id"), String(refused));
  const { checkAbout } = await import("../public/js/ai/requests.js");
  eq(checkAbout({ language: "nl", unit: "p:travel.nadruk" }).unit, { id: "p:travel.nadruk", kind: "pattern" });
  eq(checkAbout({ language: "nl", unit: "p:v2" }).unit.name, "Verb second");
  let unknown = null;
  try {
    checkAbout({ language: "nl", unit: "p:nope" });
  } catch (error) {
    unknown = error.message;
  }
  ok(unknown?.includes('has no pattern "nope"'), String(unknown));
});




console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

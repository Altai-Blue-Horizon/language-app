// Parked from scripts/test-shape-marks.mjs with Lexicommons' server (4 Dec 2026): the pack guide's mark examples (src/pack-guide.ts,
// the guide an AI writing packs reads) each place without a problem. Runs from here against the parked server and the app:
// `node parked/server/scripts/test-shape-marks.mjs`.
import assert from "node:assert/strict";
import { shapesFromAuthoring } from "../../../public/js/study/shape-marks.js";
const check = (name, fn) => {
  try { fn(); console.log(`ok    ${name}`); } catch (error) { console.log(`FAIL  ${name}: ${error.message}`); process.exitCode = 1; }
};

{
  const { readFileSync } = await import("node:fs");
  const guide = readFileSync(new URL("../src/pack-guide.ts", import.meta.url), "utf8");
  const section = guide.slice(guide.indexOf("## Shapes"), guide.indexOf("## ", guide.indexOf("## Shapes") + 3));
  // Each { "shape": … } in the section, its braces balanced (a mark holds lists and strings, never a brace in a string here).
  const examples = [];
  for (let at = section.indexOf('{ "shape"'); at >= 0; at = section.indexOf('{ "shape"', at + 1)) {
    let depth = 0;
    for (let i = at; i < section.length; i++) {
      if (section[i] === "{") depth++;
      else if (section[i] === "}" && --depth === 0) {
        examples.push(section.slice(at, i + 1));
        break;
      }
    }
  }
  const SENTENCES = [
    ["Yo", "hablo", "español"],
    ["Ik", "heb", "gisteren", "een", "boek", "gelezen"],
    ["هم", "يكتبون"],
    ["La", "casa", "es", "grande"],
    ["Op", "de", "bank", "ligt", "een", "boek"],
    ["私", "は", "学生", "です"],
  ];
  check(`the pack guide's ${examples.length} mark examples each place without a problem`, () => {
    assert.ok(examples.length >= 7, `found only ${examples.length} examples in the guide's Shapes section`);
    for (const text of examples) {
      const mark = JSON.parse(text);
      const placed = SENTENCES.some((words) => {
        const { shapes, problems } = shapesFromAuthoring({ x: [mark] }, words);
        return !problems.length && shapes?.x?.length === 1;
      });
      assert.ok(placed, `no example sentence takes ${text}`);
    }
  });
}

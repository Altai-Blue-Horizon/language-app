// The cases the server's cleaning is checked against (scripts/fixtures/clean-cases.json) are what the app's cleaning gives today
// (public/js/lx/error-clean.js, lx/bug-rules.js): a change to the app's rules fails here until the file is written again
// (node scripts/clean-cases.mjs), and then the plugin's test (tests/php/test-clean.php) says whether PHP still gives the same.
//   node scripts/test-clean-cases.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { FIXTURE, outputs } from "./clean-cases.mjs";

let passed = 0;
let failed = 0;
const now = JSON.stringify(outputs());
const kept = JSON.stringify(JSON.parse(readFileSync(FIXTURE, "utf8")));
if (now === kept) {
  passed++;
  console.log("ok    the fixture is what the app's cleaning gives today");
} else {
  failed++;
  console.log("FAIL  the fixture is not what the app's cleaning gives today: run node scripts/clean-cases.mjs, then the plugin's tests");
}
const cases = JSON.parse(kept);
if (Object.values(cases).every((list) => list.length > 1)) {
  passed++;
  console.log("ok    every rule has cases");
} else {
  failed++;
  console.log("FAIL  a rule has fewer than two cases");
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

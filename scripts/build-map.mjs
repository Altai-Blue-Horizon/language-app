// Draws a course map's outline from Natural Earth (public domain): library/maps/<map>.recipe.json → library/maps/<map>.json.
// Run once when a map is added or its recipe changes; the result is checked in, so neither the build nor the app needs the
// (3 MB) Natural Earth file. Usage:
//   node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson> <map>
// The file comes from https://github.com/nvkelso/natural-earth-vector (geojson/ne_50m_admin_0_countries.geojson).
// Ends with "Wrote library/maps/<map>.json: …"; exit 1 when the map or its places are refused (study/map-outline.js checkMap).

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMap, checkMap } from "../public/js/study/map-outline.js";
import { checkPlaces } from "../public/js/study/course-plan.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SOURCE = "Natural Earth, Admin 0 countries 1:50m (public domain, naturalearthdata.com)";

const [, , dataFile, map] = process.argv;
if (!dataFile || !map) {
  console.error("Usage: node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson> <map>");
  process.exit(2);
}
const recipe = JSON.parse(readFileSync(join(ROOT, "library/maps", `${map}.recipe.json`), "utf8"));
const built = buildMap(JSON.parse(readFileSync(dataFile, "utf8")), recipe, SOURCE);
const { places } = checkPlaces(JSON.parse(readFileSync(join(ROOT, "library/places", `${map}.json`), "utf8")));
const { errors } = checkMap(built, { places: places ?? {} });
if (errors.length || !places) {
  console.error(`library/maps/${map}.json is refused: ${errors.map((e) => `${e.at}: ${e.message}`).join("; ") || "its places list is refused"}`);
  process.exit(1);
}
const text = `${JSON.stringify(built, null, 1)}\n`;
writeFileSync(join(ROOT, "library/maps", `${map}.json`), text);
console.log(`Wrote library/maps/${map}.json: ${built.countries.length} countries, ${(text.length / 1024).toFixed(1)} KB.`);

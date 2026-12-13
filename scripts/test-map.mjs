// The Learn map's outline (public/js/study/map-outline.js, scripts/build-map.mjs, docs/course-format.md "The map's outline"):
// the drawing rules on small made-up shapes, the checks refusing a broken map or a place off the land, and the maps in
// library/maps/ against their places lists.
//   node scripts/test-map.mjs   (exit 0 = pass)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildMap, checkMap, clipRing, frameOf, inside, pathOf, project, ringsOf, simplify } from "../public/js/study/map-outline.js";
import { checkPlaces } from "../public/js/study/course-plan.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Projection: the frame's corners land on the picture's corners; north is up; a degree east is shorter than a degree north.
const frame = frameOf({ west: 10, south: 40, east: 12, north: 42, width: 200 });
check("the north-west corner is 0 0", same(project(10, 42, frame), [0, 0]));
check("the south-east corner is width height", same(project(12, 40, frame), [200, frame.height]));
check("a degree east is cos(latitude) of a degree north", frame.height > 200 && Math.abs(frame.height - 200 / Math.cos(41 * Math.PI / 180)) < 1, `height ${frame.height}`);

// Simplifying keeps the ends and the corners, drops points on a straight line.
const line = [[0, 0], [1, 0.1], [2, 0], [3, 5], [4, 0]];
check("simplify drops a point closer than the tolerance", same(simplify(line, 0.5), [[0, 0], [2, 0], [3, 5], [4, 0]]), JSON.stringify(simplify(line, 0.5)));
check("simplify keeps every point with tolerance 0", same(simplify(line, 0), line));

// Clipping cuts a ring at the frame, and drops one wholly outside.
const clipped = clipRing([[-10, 10], [50, 10], [50, 20], [-10, 20]], 30, 30);
check("a ring is cut at the frame's edge", clipped.every(([x, y]) => x >= 0 && x <= 30 && y >= 0 && y <= 30) && clipped.length === 4, JSON.stringify(clipped));
check("a ring outside the frame disappears", clipRing([[40, 40], [50, 40], [50, 50]], 30, 30).length === 0);

// Paths round-trip, and holes count as outside (San Marino inside Italy).
const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
const hole = [[4, 4], [6, 4], [6, 6], [4, 6]];
check("a path reads back as its rings", same(ringsOf(pathOf([square, hole])), [square, hole]));
check("a point in the land is inside", inside([2, 2], [square, hole]));
check("a point in a hole is outside", !inside([5, 5], [square, hole]));

// Building from made-up data: main and neighbour, a tiny island dropped, a missing country refused.
const country = (code, polygons, extra = {}) => ({ properties: { ISO_A2: code, ...extra }, geometry: { type: "MultiPolygon", coordinates: polygons } });
const box = (w, s, e, n) => [[[w, s], [e, s], [e, n], [w, n], [w, s]]];
const data = { features: [country("AA", [box(10.2, 40.2, 11.5, 41.8), box(11.9, 40.05, 11.91, 40.06)]), country("-99", [box(11.5, 40, 13, 42)], { ISO_A2: "-99", ISO_A2_EH: "BB" })] };
const recipe = { map: "test", main: ["AA"], neighbours: ["BB"], frame: { west: 10, south: 40, east: 12, north: 42, width: 200 }, tolerance: 0.5, minArea: 3 };
const built = buildMap(data, recipe, "made up");
check("the main country and the neighbour are drawn, main first", same(built.countries.map((c) => [c.code, c.main]), [["AA", true], ["BB", false]]), JSON.stringify(built.countries.map((c) => c.code)));
check("a country written -99 is found by ISO_A2_EH", built.countries[1]?.code === "BB");
check("an island too small to see is dropped", ringsOf(built.countries[0].path).length === 1, built.countries[0].path);
check("the neighbour is cut at the frame", ringsOf(built.countries[1].path).flat().every(([x]) => x <= 200));
let refused = "";
try { buildMap(data, { ...recipe, neighbours: ["CC"] }, "made up"); } catch (error) { refused = error.message; }
check("a country missing from the data stops the build", /CC/.test(refused), refused || "no error");

// The checks: a sound map passes; a place off the land, outside the frame, a broken path, no source, no main country are refused.
const places = { here: { name: "Here", lat: 41, lon: 10.8 } };
check("a sound map passes", checkMap(built, { places }).map !== null, JSON.stringify(checkMap(built, { places }).errors));
const refusedBy = (raw, placesHere = places) => checkMap(raw, { places: placesHere }).errors.map((e) => e.at).join(",");
check("a place in the sea is refused", refusedBy(built, { sea: { name: "Sea", lat: 41, lon: 10.05 } }) === "sea");
check("a place near the coast passes", refusedBy(built, { coast: { name: "Coast", lat: 41, lon: 10.17 } }) === "");
check("a place outside the frame is refused", refusedBy(built, { far: { name: "Far", lat: 45, lon: 10.8 } }) === "far");
check("a broken outline is refused", refusedBy({ ...built, countries: [{ ...built.countries[0], path: "M1 2 L<script>" }] }).includes("AA"));
check("a map without its source is refused", refusedBy({ ...built, source: "" }).includes("source"));
check("a map without a main country is refused", refusedBy({ ...built, countries: built.countries.map((c) => ({ ...c, main: false })) }, {}).includes("countries"));

// The maps in library/maps/: each is sound and every place of its places list sits on its land.
const dir = join(import.meta.dirname, "../library/maps");
const maps = readdirSync(dir).filter((name) => name.endsWith(".json") && !name.endsWith(".recipe.json"));
check("library/maps/ holds the Italian map", maps.includes("italy.json"), maps.join(", "));
for (const name of maps) {
  const raw = JSON.parse(readFileSync(join(dir, name), "utf8"));
  const recipeHere = JSON.parse(readFileSync(join(dir, name.replace(".json", ".recipe.json")), "utf8"));
  const { places: placesHere } = checkPlaces(JSON.parse(readFileSync(join(dir, "../places", name), "utf8")));
  const { errors } = checkMap(raw, { places: placesHere ?? {} });
  check(`${name}: sound, every place on land`, placesHere && !errors.length, errors.map((e) => `${e.at}: ${e.message}`).join("; "));
  check(`${name}: drawn by its recipe's frame`, raw.map === recipeHere.map && ["west", "south", "east", "north", "width"].every((k) => raw.frame[k] === recipeHere.frame[k]));
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

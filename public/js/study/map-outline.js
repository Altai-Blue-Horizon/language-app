// The outline under a course's Learn map (strategy: "The Learn map"; docs/course-format.md, "The map's outline").
// scripts/build-map.mjs turns open map data (Natural Earth, public domain) into library/maps/<map>.json once, by these rules;
// the app draws that file and puts each place where project() says, so outline and dots always share one projection.
// Nothing here fetches anything: the outline is plain data and works offline.

export const MAP_FORMAT = "abh-map";
export const MAP_VERSION = 1;

/**
 * The frame a map is drawn in: lon/lat bounds and a width; the height follows from the projection.
 * Equirectangular, with longitudes shortened by cos(middle latitude) so a country keeps its shape (fine at country size).
 */
export function frameOf({ west, south, east, north, width = 1000 }) {
  const k = Math.cos(((south + north) / 2) * Math.PI / 180);
  const scale = width / ((east - west) * k);
  return { west, south, east, north, width, height: Math.round((north - south) * scale), k, scale };
}

/** [x, y] of a lon/lat in the frame, rounded to one decimal (x right, y down). */
export function project(lon, lat, frame) {
  const x = (lon - frame.west) * frame.k * frame.scale;
  const y = (frame.north - lat) * frame.scale;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

/** Douglas-Peucker: drops points closer than `tolerance` to the line they sit on; first and last are always kept. */
export function simplify(points, tolerance) {
  if (points.length < 3) return points.slice();
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let far = -1;
    let farDist = tolerance;
    for (let i = a + 1; i < b; i++) {
      const d = distanceToSegment(points[i], points[a], points[b]);
      if (d > farDist) { far = i; farDist = d; }
    }
    if (far >= 0) {
      keep[far] = 1;
      stack.push([a, far], [far, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function distanceToSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** A polygon ring cut to the rectangle 0..width × 0..height (Sutherland-Hodgman); an empty array when nothing is left. */
export function clipRing(ring, width, height) {
  const edges = [
    [(p) => p[0] >= 0, (p, q) => cross(p, q, 0, 0)],
    [(p) => p[0] <= width, (p, q) => cross(p, q, 0, width)],
    [(p) => p[1] >= 0, (p, q) => cross(p, q, 1, 0)],
    [(p) => p[1] <= height, (p, q) => cross(p, q, 1, height)],
  ];
  let out = ring;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const p = input[i];
      const q = input[(i + 1) % input.length];
      if (inside(p)) {
        out.push(p);
        if (!inside(q)) out.push(cut(p, q));
      } else if (inside(q)) out.push(cut(p, q));
    }
    if (!out.length) return [];
  }
  return out;
}

function cross(p, q, axis, at) {
  const t = (at - p[axis]) / (q[axis] - p[axis]);
  const point = [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
  point[axis] = at;
  return point.map((v) => Math.round(v * 10) / 10);
}

/** An SVG path ("M x y L … Z" per ring) from rings of [x, y]. */
export function pathOf(rings) {
  return rings.map((ring) => `M${ring.map(([x, y]) => `${x} ${y}`).join("L")}Z`).join("");
}

/** Rings of [x, y] back from a path written by pathOf (the checks and tests read the file's own paths). */
export function ringsOf(path) {
  return path.split("Z").filter(Boolean).map((part) => part.slice(1).split("L").map((pair) => pair.split(" ").map(Number)));
}

/** Whether [x, y] lies inside rings of [x, y] (even-odd rule, so holes such as San Marino inside Italy count as outside). */
export function inside([x, y], rings) {
  let hit = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

/**
 * library/maps/<map>.json from a Natural Earth countries file (GeoJSON) and the map's recipe
 * (library/maps/<map>.recipe.json: { map, main: [ISO codes], neighbours: [ISO codes], frame: {west, south, east, north, width}, tolerance }).
 * The main countries are the course's own; neighbours are drawn in grey. Islands smaller than `minArea` (frame units²) are dropped.
 */
export function buildMap(geojson, recipe, source) {
  const frame = frameOf(recipe.frame);
  const wanted = [...recipe.main, ...recipe.neighbours];
  const byCode = new Map();
  for (const feature of geojson.features ?? []) {
    const code = codeOf(feature.properties ?? {});
    // Some codes have several features (Australia and its territories): all of them are drawn.
    if (wanted.includes(code)) byCode.set(code, [...(byCode.get(code) ?? []), ...polygonsOf(feature.geometry)]);
  }
  const missing = wanted.filter((code) => !byCode.has(code));
  if (missing.length) throw new Error(`The map data has no country ${missing.join(", ")}.`);
  const minArea = recipe.minArea ?? 4;
  const countries = wanted.map((code) => {
    const rings = [];
    for (const polygon of byCode.get(code)) {
      for (const ring of polygon) {
        const projected = ring.map(([lon, lat]) => project(lon, lat, frame));
        let simple = simplify(projected, recipe.tolerance ?? 1);
        if (simple.length > 1 && simple[0][0] === simple.at(-1)[0] && simple[0][1] === simple.at(-1)[1]) simple = simple.slice(0, -1);
        const clipped = clipRing(simple, frame.width, frame.height);
        if (clipped.length >= 3 && Math.abs(area(clipped)) >= minArea) rings.push(clipped);
      }
    }
    return { code, main: recipe.main.includes(code), path: pathOf(rings) };
  }).filter((country) => country.path);
  return {
    format: MAP_FORMAT,
    version: MAP_VERSION,
    map: recipe.map,
    source,
    frame: { west: frame.west, south: frame.south, east: frame.east, north: frame.north, width: frame.width, height: frame.height },
    countries,
  };
}

function polygonsOf(geometry) {
  if (geometry?.type === "Polygon") return [geometry.coordinates];
  if (geometry?.type === "MultiPolygon") return geometry.coordinates;
  return [];
}

function codeOf(properties) {
  // Natural Earth writes -99 in ISO_A2 for a few countries (France, Norway); ISO_A2_EH holds their code.
  const code = properties.ISO_A2 && properties.ISO_A2 !== "-99" ? properties.ISO_A2 : properties.ISO_A2_EH;
  return typeof code === "string" ? code : "";
}

function area(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  return sum / 2;
}

/** The shortest distance from [x, y] to any edge of rings of [x, y]. */
export function distanceToRings(point, rings) {
  let best = Infinity;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) best = Math.min(best, distanceToSegment(point, ring[j], ring[i]));
  return best;
}

/** How far (frame units) a place may sit off the drawn coast: towns on a coast or lagoon (Venezia) can fall just outside a simplified outline. */
export const COAST_ROOM = 8;

/**
 * Checks a map file, and that every place of its places list sits on land of a country it draws (or within COAST_ROOM of
 * its coast), inside the frame.
 * Returns { map, errors: [{ at, message }] }; map is null when there are errors.
 */
export function checkMap(raw, { places } = {}) {
  const errors = [];
  const err = (at, message) => errors.push({ at, message });
  if (!raw || raw.format !== MAP_FORMAT || raw.version !== MAP_VERSION) err("format", `A map is format ${MAP_FORMAT}, version ${MAP_VERSION}.`);
  const f = raw?.frame ?? {};
  const okFrame = ["west", "south", "east", "north", "width", "height"].every((key) => Number.isFinite(f[key])) && f.east > f.west && f.north > f.south && f.width > 0 && f.height > 0;
  if (!okFrame) err("frame", "A map has a frame: west, south, east, north, width and height.");
  if (typeof raw?.source !== "string" || !raw.source.trim()) err("source", "A map says where its outline comes from (its licence and credit).");
  const countries = Array.isArray(raw?.countries) ? raw.countries : [];
  if (!countries.some((country) => country?.main)) err("countries", "A map draws at least one main country.");
  const land = [];
  for (const country of countries) {
    if (typeof country?.path !== "string" || !/^(M[\d. L-]+Z)+$/.test(country.path)) {
      err(country?.code ?? "country", "A country's outline is a path of M … L … Z rings.");
      continue;
    }
    land.push(ringsOf(country.path));
  }
  if (okFrame && places) {
    const frame = frameOf(f);
    for (const [id, place] of Object.entries(places)) {
      const point = project(place.lon, place.lat, frame);
      if (point[0] < 0 || point[1] < 0 || point[0] > f.width || point[1] > f.height) err(id, `${id} lies outside the map's frame.`);
      else if (!land.some((rings) => inside(point, rings) || distanceToRings(point, rings) <= COAST_ROOM)) err(id, `${id} isn't on land of any country the map draws (check its lat and lon).`);
    }
  }
  return { map: errors.length ? null : raw, errors };
}

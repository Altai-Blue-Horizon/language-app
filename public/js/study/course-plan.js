// A course plan: one language's units as a network, the data the Learn map is drawn from (docs/course-format.md,
// strategy "The Learn map"). Each unit has a fixed id, a title, a place on the map, the units it needs, whether it's
// optional (a dead end nothing required builds on), and its lessons in the packs, in order. Pure (no DOM, no storage),
// so the build, the tests and later the app check a plan with the same code. A plan is only ever data.
//
// A plan (format abh-course, version 1):
//   language  the language it teaches; map: the places list it uses (library/places/<map>.json)
//   units     each { id, title, place, needs: [unit id], optional?: true, lessons: ["<pack id>/<lesson id>"] }
//   removed   unit ids taken off the plan: an id is never reused, so answers given in it stay its own
//
// checkCourse(plan, { places, packs, everUsed }) → { plan, errors }: the plan (null when there are errors) and every
// error at once, each { at, message }. places: the map's places ({ id: { name, lat, lon } }); packs: the packs the
// lessons are in ({ id: pack }, as pack-format.js keeps them); everUsed: every unit id earlier versions of the plan had
// (optional), each of which must still be a unit or be listed in removed.
//
// The rules:
//   - exactly one unit needs nothing: the start; every other unit needs at least one unit, so all are reached from it
//   - no circles in the needs
//   - a required unit never needs an optional one (an optional unit is a dead end)
//   - every word and phrase a lesson's sentences use is taught by that lesson, an earlier lesson of its unit, or a unit
//     it needs (directly or further back), so a learner who came by any route knows it
//   - every place is on the map, every lesson is in its pack, and a lesson belongs to one unit only

export const COURSE_FORMAT = "abh-course";
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** { plan, errors } for a course plan; see the top of this file. */
export function checkCourse(raw, { places = {}, packs = {}, everUsed = [] } = {}) {
  const errors = [];
  const err = (at, message) => errors.push({ at, message });
  if (!raw || typeof raw !== "object") return { plan: null, errors: [{ at: "", message: "A plan is an object." }] };
  if (raw.format !== COURSE_FORMAT || raw.version !== 1) err("format", `A plan is format ${COURSE_FORMAT}, version 1.`);
  if (typeof raw.language !== "string" || !raw.language) err("language", "A plan names its language.");
  if (typeof raw.map !== "string" || !ID.test(raw.map)) err("map", "A plan names its map (lowercase letters, digits and dashes).");
  const units = Array.isArray(raw.units) ? raw.units : [];
  if (!units.length) err("units", "A plan has at least one unit.");
  const removed = Array.isArray(raw.removed) ? raw.removed : [];
  if (raw.removed !== undefined && !Array.isArray(raw.removed)) err("removed", "removed is a list of unit ids.");

  // Each unit's own fields.
  const byId = new Map();
  for (const [i, unit] of units.entries()) {
    const at = `units[${i}]`;
    if (!unit || typeof unit !== "object") {
      err(at, "A unit is an object.");
      continue;
    }
    if (typeof unit.id !== "string" || !ID.test(unit.id)) err(`${at}.id`, "A unit's id is lowercase letters, digits and dashes.");
    else if (byId.has(unit.id)) err(`${at}.id`, `Two units are called ${unit.id}.`);
    else byId.set(unit.id, unit);
    if (removed.includes(unit.id)) err(`${at}.id`, `${unit.id} is listed as removed: a removed id is never used again.`);
    if (typeof unit.title !== "string" || !unit.title.trim()) err(`${at}.title`, "A unit has a title.");
    if (typeof unit.place !== "string" || !Object.hasOwn(places, unit.place)) err(`${at}.place`, `${unit.id}'s place ${JSON.stringify(unit.place)} isn't on the map.`);
    if (!Array.isArray(unit.needs)) err(`${at}.needs`, "needs is a list of unit ids (empty for the start).");
    if (unit.optional !== undefined && unit.optional !== true) err(`${at}.optional`, "optional is true, or left out.");
    if (!Array.isArray(unit.lessons) || !unit.lessons.length) err(`${at}.lessons`, `${unit.id} has at least one lesson.`);
  }

  // Ids from earlier versions: still a unit, or listed as removed.
  for (const id of everUsed) {
    if (!byId.has(id) && !removed.includes(id)) err("removed", `${id} was a unit before: keep it, or list it in removed so its id is never reused.`);
  }

  // Needs: known units, one start, no circles, no required unit on an optional one.
  const needsOf = (unit) => (Array.isArray(unit.needs) ? unit.needs.filter((id) => byId.has(id)) : []);
  for (const unit of byId.values()) {
    for (const id of Array.isArray(unit.needs) ? unit.needs : []) {
      if (!byId.has(id)) err(`${unit.id}.needs`, `${unit.id} needs ${id}, which isn't a unit.`);
      else if (id === unit.id) err(`${unit.id}.needs`, `${unit.id} needs itself.`);
      else if (!unit.optional && byId.get(id).optional) err(`${unit.id}.needs`, `${unit.id} is required but needs ${id}, which is optional.`);
    }
  }
  const starts = [...byId.values()].filter((unit) => Array.isArray(unit.needs) && unit.needs.length === 0);
  if (byId.size && starts.length !== 1) err("units", `Exactly one unit needs nothing (the start); ${starts.length ? starts.map((u) => u.id).join(", ") : "none"} do.`);
  const circle = findCircle(byId, needsOf);
  if (circle) err("units", `The needs go in a circle: ${circle.join(" → ")}.`);

  // Lessons: in their pack, in one unit only.
  const lessonOf = new Map();
  const ownerOf = new Map();
  for (const unit of byId.values()) {
    for (const ref of Array.isArray(unit.lessons) ? unit.lessons : []) {
      const [packId, lessonId] = typeof ref === "string" ? ref.split("/") : [];
      const lesson = packs[packId]?.lessons?.find((l) => l.id === lessonId);
      if (!lesson) err(`${unit.id}.lessons`, `${ref} isn't a lesson in the packs.`);
      else if (ownerOf.has(ref)) err(`${unit.id}.lessons`, `${ref} is in ${ownerOf.get(ref)} already: a lesson belongs to one unit.`);
      else {
        ownerOf.set(ref, unit.id);
        lessonOf.set(ref, { lesson, pack: packs[packId] });
      }
    }
  }

  // Words and phrases: taught before they're used, along every route (only once the network itself is sound).
  if (!errors.length) {
    const taught = new Map(); // unit id → { words, phrases } its lessons teach
    for (const unit of byId.values()) {
      const words = new Set();
      const phrases = new Set();
      for (const ref of unit.lessons) {
        const { lesson } = lessonOf.get(ref);
        for (const word of lesson.words ?? []) words.add(word.lemma);
        for (const phrase of lesson.phrases ?? []) phrases.add(phrase);
      }
      taught.set(unit.id, { words, phrases });
    }
    for (const unit of byId.values()) {
      const known = { words: new Set(), phrases: new Set() };
      for (const id of ancestors(unit.id, byId, needsOf)) {
        for (const w of taught.get(id).words) known.words.add(w);
        for (const p of taught.get(id).phrases) known.phrases.add(p);
      }
      for (const ref of unit.lessons) {
        const { lesson, pack } = lessonOf.get(ref);
        for (const word of lesson.words ?? []) known.words.add(word.lemma);
        for (const phrase of lesson.phrases ?? []) known.phrases.add(phrase);
        const items = new Map((pack.items ?? []).map((item) => [item.id, item]));
        for (const itemId of lesson.items ?? []) {
          const item = items.get(itemId);
          if (!item) continue; // the pack's own checks report a lesson's missing sentence
          for (const [, lemma] of item.words ?? []) {
            if (lemma && !known.words.has(lemma)) err(`${unit.id}.lessons`, `${ref}'s sentence ${itemId} uses "${lemma}", which ${unit.id} and the units it needs don't teach first.`);
          }
          for (const phrase of item.chunks ?? []) {
            const id = phrase.replace(/^c:/, "");
            if (!known.phrases.has(id)) err(`${unit.id}.lessons`, `${ref}'s sentence ${itemId} uses the phrase ${id}, which ${unit.id} and the units it needs don't teach first.`);
          }
        }
      }
    }
  }

  if (errors.length) return { plan: null, errors };
  return { plan: { format: COURSE_FORMAT, version: 1, language: raw.language, map: raw.map, units: units.map(cleanUnit), removed: [...removed] }, errors };
}

/** The ids a unit builds on, directly or further back (not itself). */
export function ancestors(id, byId, needsOf) {
  const seen = new Set();
  const walk = (at) => {
    for (const need of needsOf(byId.get(at))) {
      if (seen.has(need)) continue;
      seen.add(need);
      walk(need);
    }
  };
  walk(id);
  return seen;
}

/** A circle in the needs as a list of ids (first repeated at the end), or null. */
function findCircle(byId, needsOf) {
  const state = new Map(); // id → "open" while on the current route, "done" after
  const route = [];
  const visit = (id) => {
    if (state.get(id) === "done") return null;
    if (state.get(id) === "open") return [...route.slice(route.indexOf(id)), id];
    state.set(id, "open");
    route.push(id);
    for (const need of needsOf(byId.get(id))) {
      const found = visit(need);
      if (found) return found;
    }
    route.pop();
    state.set(id, "done");
    return null;
  };
  for (const id of byId.keys()) {
    const found = visit(id);
    if (found) return found;
  }
  return null;
}

const cleanUnit = (unit) => ({
  id: unit.id,
  title: unit.title,
  place: unit.place,
  needs: [...unit.needs],
  ...(unit.optional ? { optional: true } : {}),
  lessons: [...unit.lessons],
});

/**
 * { places, errors } for a map's places list: { format: "abh-places", version: 1, map, places: { id: { name, lat, lon } } },
 * names as the language writes them, coordinates in degrees.
 */
export function checkPlaces(raw) {
  const errors = [];
  const err = (at, message) => errors.push({ at, message });
  if (!raw || raw.format !== "abh-places" || raw.version !== 1) err("format", "A places list is format abh-places, version 1.");
  if (typeof raw?.map !== "string" || !ID.test(raw.map)) err("map", "A places list names its map.");
  const places = raw?.places && typeof raw.places === "object" ? raw.places : {};
  if (!Object.keys(places).length) err("places", "A places list has at least one place.");
  for (const [id, place] of Object.entries(places)) {
    if (!ID.test(id)) err(id, "A place's id is lowercase letters, digits and dashes.");
    if (typeof place?.name !== "string" || !place.name.trim()) err(id, `${id} has a name.`);
    if (!(Number.isFinite(place?.lat) && place.lat >= -90 && place.lat <= 90)) err(id, `${id}'s lat is a number from -90 to 90.`);
    if (!(Number.isFinite(place?.lon) && place.lon >= -180 && place.lon <= 180)) err(id, `${id}'s lon is a number from -180 to 180.`);
  }
  return { places: errors.length ? null : places, errors };
}

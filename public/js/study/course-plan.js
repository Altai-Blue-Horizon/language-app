// A course plan: one language's units as a network, the data the Learn map is drawn from (docs/course-format.md,
// strategy "The Learn map" and "Four kinds of practice"). Each unit has a fixed id, a title, its can-do goal, a place on the
// map, the units it needs, whether it's optional (a dead end nothing required builds on), and its path: the stops a learner
// takes in order. Pure (no DOM, no storage), so the build, the tests and later the app check a plan with the same code. A plan
// is only ever data.
//
// A plan (format abh-course, version 2):
//   language  the language it teaches; map: the places list it uses (library/places/<map>.json)
//   units     each { id, title, canDo, place, needs: [unit id], optional?: true, path: [stop] }, a stop being one of
//               { lesson: "<pack id>/<lesson id>" }   study: new items, played in sessions of the learner's size
//               { story: "<pack id>/<story id>" }     input: a story or dialogue of known words, with questions
//               { speaking: "<pack id>/<task id>" }   output: a task to say (or write) with the parts it must contain
//               { speed: true }                       fluency: the unit's known items, fast
//               { test: true }                        the unit test, always the last stop
//   removed   unit ids taken off the plan: an id is never reused, so answers given in it stay its own
//
// checkCourse(plan, { places, packs, everUsed }) → { plan, errors }: the plan (null when there are errors) and every
// error at once, each { at, message }. places: the map's places ({ id: { name, lat, lon } }); packs: the packs the
// stops are in ({ id: pack }, as pack-format.js keeps them); everUsed: every unit id earlier versions of the plan had
// (optional), each of which must still be a unit or be listed in removed.
//
// The rules:
//   - exactly one unit needs nothing: the start; every other unit needs at least one unit, so all are reached from it
//   - no circles in the needs; a required unit never needs an optional one (an optional unit is a dead end)
//   - a path has at least one lesson, a speed round only after a lesson, and exactly one unit test, as its last stop
//   - a lesson has LESSON_ITEMS new items (words, phrases, its pattern); every new item is used by one of its sentences, and
//     each can be practised in its own session: some sentence uses it with only the lesson's items introduced before it
//     (a session may start anywhere in a lesson)
//   - every word and phrase a sentence, a story or a speaking task's model uses is taught first: by an earlier stop of its
//     unit or a unit it needs (directly or further back), so a learner who came by any route knows it; a story may carry a
//     few new words of its own (glossed, at most STORY_NEW of its words), and a story outside the start unit takes at
//     least STORY_RECYCLED of its words from earlier units
//   - every place is on the map, every stop's content is in its pack, and belongs to one unit only

export const COURSE_FORMAT = "abh-course";
export const COURSE_VERSION = 2;
/** New items a lesson teaches: 8–12, small enough to finish in a day or two (strategy, Lessons and sessions; Rafael, 14 Dec 2026). */
export const LESSON_ITEMS = { least: 8, most: 12 };
/** The share of a story's words that may be new (glossed, never tested): input needs 95–98% known words. */
export const STORY_NEW = 0.05;
/** The share of a story's words that come from earlier units, outside the start unit (strategy, Recycling). */
export const STORY_RECYCLED = 1 / 3;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STOP_KINDS = ["lesson", "story", "speaking", "speed", "test"];

/** The kind of a stop ("lesson", "story", "speaking", "speed", "test"), or null when it isn't one. */
export const stopKind = (stop) => {
  if (!stop || typeof stop !== "object") return null;
  const keys = Object.keys(stop);
  return keys.length === 1 && STOP_KINDS.includes(keys[0]) ? keys[0] : null;
};

/** A unit's lessons, in path order, as "<pack id>/<lesson id>". */
export const lessonsOf = (unit) => (Array.isArray(unit?.path) ? unit.path.filter((stop) => stopKind(stop) === "lesson").map((stop) => stop.lesson) : []);

/** { plan, errors } for a course plan; see the top of this file. */
export function checkCourse(raw, { places = {}, packs = {}, everUsed = [] } = {}) {
  const errors = [];
  const err = (at, message) => errors.push({ at, message });
  if (!raw || typeof raw !== "object") return { plan: null, errors: [{ at: "", message: "A plan is an object." }] };
  if (raw.format !== COURSE_FORMAT || raw.version !== COURSE_VERSION) err("format", `A plan is format ${COURSE_FORMAT}, version ${COURSE_VERSION}.`);
  if (typeof raw.language !== "string" || !raw.language) err("language", "A plan names its language.");
  if (typeof raw.map !== "string" || !ID.test(raw.map)) err("map", "A plan names its map (lowercase letters, digits and dashes).");
  const units = Array.isArray(raw.units) ? raw.units : [];
  if (!units.length) err("units", "A plan has at least one unit.");
  const removed = Array.isArray(raw.removed) ? raw.removed : [];
  if (raw.removed !== undefined && !Array.isArray(raw.removed)) err("removed", "removed is a list of unit ids.");

  // Each unit's own fields, and the shape of its path.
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
    if (typeof unit.canDo !== "string" || !unit.canDo.trim()) err(`${at}.canDo`, `${unit.id} has a can-do goal in plain words.`);
    if (typeof unit.place !== "string" || !Object.hasOwn(places, unit.place)) err(`${at}.place`, `${unit.id}'s place ${JSON.stringify(unit.place)} isn't on the map.`);
    if (!Array.isArray(unit.needs)) err(`${at}.needs`, "needs is a list of unit ids (empty for the start).");
    if (unit.optional !== undefined && unit.optional !== true) err(`${at}.optional`, "optional is true, or left out.");
    const path = Array.isArray(unit.path) ? unit.path : null;
    if (!path || !path.length) {
      err(`${at}.path`, `${unit.id} has a path of stops.`);
      continue;
    }
    const kinds = path.map(stopKind);
    kinds.forEach((kind, s) => {
      if (!kind) err(`${unit.id}.path[${s}]`, `${unit.id}'s stop ${s + 1} is one of { lesson }, { story }, { speaking }, { speed: true }, { test: true }.`);
      else if ((kind === "speed" || kind === "test") && path[s][kind] !== true) err(`${unit.id}.path[${s}]`, `${unit.id}'s stop ${s + 1} is { ${kind}: true }.`);
    });
    if (!kinds.includes("lesson")) err(`${unit.id}.path`, `${unit.id} has at least one lesson.`);
    const speedAt = kinds.indexOf("speed");
    if (speedAt >= 0 && !kinds.slice(0, speedAt).includes("lesson")) err(`${unit.id}.path`, `${unit.id}'s speed round comes after a lesson: it uses the unit's known items.`);
    const tests = kinds.filter((kind) => kind === "test").length;
    if (tests !== 1 || kinds.at(-1) !== "test") err(`${unit.id}.path`, `${unit.id}'s path ends with its unit test, and has only that one.`);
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

  // Each stop's content: in its pack, in one unit only.
  const SECTION = { lesson: "lessons", story: "stories", speaking: "tasks" };
  const NAME = { lesson: "a lesson", story: "a story", speaking: "a speaking task" };
  const contentOf = new Map(); // "kind:ref" → { content, pack }
  const ownerOf = new Map();
  for (const unit of byId.values()) {
    for (const stop of Array.isArray(unit.path) ? unit.path : []) {
      const kind = stopKind(stop);
      if (!SECTION[kind]) continue;
      const ref = stop[kind];
      const [packId, contentId] = typeof ref === "string" ? ref.split("/") : [];
      const content = packs[packId]?.[SECTION[kind]]?.find((one) => one.id === contentId);
      const key = `${kind}:${ref}`;
      if (!content) err(`${unit.id}.path`, `${ref} isn't ${NAME[kind]} in the packs.`);
      else if (ownerOf.has(key)) err(`${unit.id}.path`, `${ref} is in ${ownerOf.get(key)} already: ${NAME[kind]} belongs to one unit.`);
      else {
        ownerOf.set(key, unit.id);
        contentOf.set(key, { content, pack: packs[packId] });
      }
    }
  }

  // Lessons on their own: their size, every new item used, each practisable in its own session.
  for (const unit of byId.values()) {
    for (const ref of lessonsOf(unit)) {
      const found = contentOf.get(`lesson:${ref}`);
      if (!found) continue;
      for (const message of lessonProblems(found.content, found.pack)) err(`${unit.id}.path`, `${ref}: ${message}`);
    }
  }

  // Words and phrases: taught before they're used, along every route (only once the network itself is sound).
  if (!errors.length) {
    const taught = new Map(); // unit id → { words, phrases } its lessons teach
    for (const unit of byId.values()) {
      const words = new Set();
      const phrases = new Set();
      for (const ref of lessonsOf(unit)) {
        const { content: lesson } = contentOf.get(`lesson:${ref}`);
        for (const word of lesson.words ?? []) words.add(word.lemma);
        for (const phrase of lesson.phrases ?? []) phrases.add(phrase);
      }
      taught.set(unit.id, { words, phrases });
    }
    for (const unit of byId.values()) {
      const earlier = { words: new Set(), phrases: new Set() };
      for (const id of ancestors(unit.id, byId, needsOf)) {
        for (const w of taught.get(id).words) earlier.words.add(w);
        for (const p of taught.get(id).phrases) earlier.phrases.add(p);
      }
      const known = { words: new Set(earlier.words), phrases: new Set(earlier.phrases) };
      const notTaught = (where, lemma) => `${where} uses "${lemma}", which ${unit.id} and the units it needs don't teach first.`;
      const notTaughtPhrase = (where, id) => `${where} uses the phrase ${id}, which ${unit.id} and the units it needs don't teach first.`;
      for (const stop of unit.path) {
        const kind = stopKind(stop);
        if (kind === "lesson") {
          const { content: lesson, pack } = contentOf.get(`lesson:${stop.lesson}`);
          for (const word of lesson.words ?? []) known.words.add(word.lemma);
          for (const phrase of lesson.phrases ?? []) known.phrases.add(phrase);
          const items = new Map((pack.items ?? []).map((item) => [item.id, item]));
          for (const itemId of lesson.items ?? []) {
            const item = items.get(itemId);
            if (!item) continue; // the pack's own checks report a lesson's missing sentence
            for (const [, lemma] of item.words ?? []) if (lemma && !known.words.has(lemma)) err(`${unit.id}.path`, notTaught(`${stop.lesson}'s sentence ${itemId}`, lemma));
            for (const phrase of item.chunks ?? []) {
              const id = phrase.replace(/^c:/, "");
              if (!known.phrases.has(id)) err(`${unit.id}.path`, notTaughtPhrase(`${stop.lesson}'s sentence ${itemId}`, id));
            }
          }
        } else if (kind === "story") {
          const { content: story } = contentOf.get(`story:${stop.story}`);
          const where = `${stop.story}`;
          const glossed = new Set(Object.keys(story.glossed ?? {}));
          let counted = 0;
          let fresh = 0;
          let recycled = 0;
          for (const line of story.lines ?? []) {
            for (const [, lemma] of line.words ?? []) {
              if (!lemma) continue;
              counted++;
              if (earlier.words.has(lemma)) recycled++;
              if (known.words.has(lemma)) continue;
              if (glossed.has(lemma)) fresh++;
              else err(`${unit.id}.path`, notTaught(`${where}`, lemma) + " A story's new word is glossed.");
            }
            for (const phrase of line.chunks ?? []) {
              const id = phrase.replace(/^c:/, "");
              counted++;
              if (earlier.phrases.has(id)) recycled++;
              if (!known.phrases.has(id)) err(`${unit.id}.path`, notTaughtPhrase(where, id));
            }
          }
          for (const lemma of glossed) if (known.words.has(lemma)) err(`${unit.id}.path`, `${where} glosses "${lemma}", which is taught already: only new words are glossed.`);
          if (counted && fresh / counted > STORY_NEW) err(`${unit.id}.path`, `${where} has ${fresh} new words in ${counted}: at most ${Math.round(STORY_NEW * 100)}% may be new.`);
          if (counted && earlier.words.size + earlier.phrases.size && recycled / counted < STORY_RECYCLED) err(`${unit.id}.path`, `${where} takes ${recycled} of its ${counted} words from earlier units: at least a third.`);
        } else if (kind === "speaking") {
          const { content: task } = contentOf.get(`speaking:${stop.speaking}`);
          for (const [, lemma] of task.model?.words ?? []) if (lemma && !known.words.has(lemma)) err(`${unit.id}.path`, notTaught(`${stop.speaking}'s model answer`, lemma));
          for (const phrase of task.model?.chunks ?? []) {
            const id = phrase.replace(/^c:/, "");
            if (!known.phrases.has(id)) err(`${unit.id}.path`, notTaughtPhrase(`${stop.speaking}'s model answer`, id));
          }
        }
      }
    }
  }

  if (errors.length) return { plan: null, errors };
  return { plan: { format: COURSE_FORMAT, version: COURSE_VERSION, language: raw.language, map: raw.map, units: units.map(cleanUnit), removed: [...removed] }, errors };
}

/**
 * What's wrong with one lesson on its own (messages): its number of new items (words, phrases and its pattern), a new item no
 * sentence uses, and a new item no sentence lets you practise in its own session. New items come in the order the lesson's
 * sentences first use them (left to right); a session takes the next few, so each needs a sentence whose new items all came
 * at or before it.
 */
export function lessonProblems(lesson, pack) {
  const problems = [];
  const fresh = [...(lesson.words ?? []).map((word) => `w:${word.lemma}`), ...(lesson.phrases ?? []).map((id) => `c:${id}`)];
  const size = fresh.length + (lesson.concept ? 1 : 0);
  if (size < LESSON_ITEMS.least || size > LESSON_ITEMS.most) problems.push(`it has ${size} new items: a lesson has ${LESSON_ITEMS.least} to ${LESSON_ITEMS.most}.`);
  const isNew = new Set(fresh);
  // A word listed with its forms is used where one of those forms is (a lesson may teach a new form of a known word: sei after sono).
  const bare = (text) => text.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "").toLocaleLowerCase();
  const formsOf = new Map((lesson.words ?? []).filter((word) => word.forms?.length).map((word) => [word.lemma, new Set(word.forms.map(bare))]));
  const wordKey = ([text, lemma]) => (lemma && (!formsOf.has(lemma) || formsOf.get(lemma).has(bare(text))) ? `w:${lemma}` : null);
  const items = new Map((pack.items ?? []).map((item) => [item.id, item]));
  const order = new Map(); // new item → when it comes
  const uses = []; // per sentence: its new items
  for (const id of lesson.items ?? []) {
    const item = items.get(id);
    if (!item) continue;
    const own = [...(item.words ?? []).map(wordKey), ...(item.chunks ?? []).map((chunk) => `c:${chunk.replace(/^c:/, "")}`)].filter((key) => key && isNew.has(key));
    for (const key of own) if (!order.has(key)) order.set(key, order.size);
    uses.push([...new Set(own)]);
  }
  const name = (key) => (key.startsWith("w:") ? `"${key.slice(2)}"` : `the phrase ${key.slice(2)}`);
  for (const key of fresh) {
    if (!order.has(key)) {
      problems.push(`${name(key)} is taught but no sentence of the lesson uses it.`);
      continue;
    }
    const at = order.get(key);
    if (!uses.some((own) => own.includes(key) && own.every((other) => order.get(other) <= at))) problems.push(`${name(key)} has no sentence of its own session: each sentence that uses it also uses a new item that comes later.`);
  }
  return problems;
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
  canDo: unit.canDo,
  place: unit.place,
  needs: [...unit.needs],
  ...(unit.optional ? { optional: true } : {}),
  path: unit.path.map((stop) => ({ ...stop })),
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

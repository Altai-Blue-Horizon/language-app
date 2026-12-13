# Course plans and places

How a course's Learn map is written down (strategy: "The Learn map"; decided with Rafael on 10 Dec 2026). The checks are in
`public/js/study/course-plan.js`; the build (`scripts/build-library.mjs`) runs them, so a plan with an error never reaches a server.

## The course plan: `library/courses/<language>.json`

One file per language. It says which units the course has and how they hang together; the content (words, sentences, lessons)
stays in the packs (`packs/`), and the plan points to their lessons. To reshape a course, edit this one file.

```json
{
  "format": "abh-course",
  "version": 1,
  "language": "it",
  "map": "italy",
  "units": [
    { "id": "ciao", "title": "Hello", "place": "roma", "needs": [], "lessons": ["it-a1/hello-1", "it-a1/hello-2"] },
    { "id": "al-bar", "title": "At the bar", "place": "milano", "needs": ["ciao"], "lessons": ["it-a1/bar-1"] },
    { "id": "il-mare", "title": "By the sea", "place": "bari", "needs": ["ciao"], "optional": true, "lessons": ["it-a1/sea-1"] }
  ],
  "removed": []
}
```

| Field | Meaning |
| --- | --- |
| `id` | Fixed for good: answers given in the unit stay attached to it. Lowercase letters, digits, dashes. |
| `title` | The unit's name. |
| `place` | Where its dot sits: an id from the map's places list. Several units may share a place. |
| `needs` | The units it builds on. Empty only for the start. |
| `optional` | `true` for a dead end (extra words, verbs, places, knowledge); left out for a required unit. |
| `lessons` | Its lessons, in order, as `<pack id>/<lesson id>`. |
| `removed` | Ids of units taken off the plan. An id is never reused. |

**What a change costs:** move a unit = change its `place`; reorder = change its `needs`; add = a new entry; remove = delete the
entry and put its id in `removed`. Progress belongs to ids, never to positions, so none of this loses anyone's answers.

## The checks

A plan is refused (and the build stops) when:

- not exactly one unit needs nothing (the start), or a unit needs a unit that isn't there, or the needs go in a circle;
- a required unit needs an optional one (an optional unit must stay a dead end);
- a lesson's sentence uses a word or phrase that isn't taught first: by that lesson, an earlier lesson of its unit, or a unit
  it needs (directly or further back), so every route to a unit has taught its words;
- a place isn't on the map, a lesson isn't in its pack, a lesson is in two units, two units share an id, a unit has no lessons;
- a unit id that any committed version of the plan had is neither a unit nor in `removed` (`scripts/test-course-ids.mjs`, from
  git's history), or an id in `removed` is used again.

## The places list: `library/places/<map>.json`

One per map (a country, or a region with its neighbours): each place's name as the course language writes it, and the
coordinates of the town centre in degrees (approximate is enough for a dot).

```json
{ "format": "abh-places", "version": 1, "map": "italy",
  "places": { "roma": { "name": "Roma", "lat": 41.90, "lon": 12.50 } } }
```

## The map's outline: `library/maps/<map>.json`

Drawn once from Natural Earth's countries (1:50m, public domain) by `node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson> <map>`,
following the map's recipe, `library/maps/<map>.recipe.json`:

```json
{ "map": "italy", "main": ["IT", "SM", "VA"], "neighbours": ["CH", "FR", "AT", "SI"],
  "frame": { "west": 5.6, "south": 35.3, "east": 19.2, "north": 47.4, "width": 1000 }, "tolerance": 0.8, "minArea": 3 }
```

- **main:** the course's own countries (drawn in the map colour); **neighbours:** drawn in grey. Countries by their ISO code.
- **frame:** the part of the world shown, in degrees, and the picture's width; the height follows. Outlines are cut at the frame.
- **tolerance:** detail dropped (in picture units); **minArea:** islands smaller than this disappear.

The result (format abh-map v1) holds the frame, the source with its credit, and one SVG path per country. The app places a dot
with `project(lon, lat, frame)` from `public/js/study/map-outline.js`, the same function that drew the outline. To change a map:
edit its recipe, download the Natural Earth file again (github.com/nvkelso/natural-earth-vector, `geojson/`), run the script.

**Checks** (`checkMap`; the script and `scripts/build-library.mjs` stop on them, `scripts/test-map.mjs` tests them): format, frame,
source, at least one main country, outlines are plain paths; every place of the map's places list is inside the frame and on land
of a country drawn, or at most 8 units off its coast (a lagoon or harbour town).

## The rules on top: `public/js/study/course-network.js`

- **Done:** every lesson of a unit is done, or it was tested out.
- **Open:** not done, and every unit it needs is done (the start always is). Everything else is **locked**; a test-out opens
  any unit at any time.
- **Next:** the first open required unit in the plan's order, else the first open optional one.
- **Placement** marks a set of units known: a unit and everything it builds on.
- **Learned** (where a lesson's wrong choices may come from): what the learner's own done units taught, plus the lesson itself.
- **A test-out** puts down every word, phrase and sentence of the unit as known (at a medium memory, checked soon in Practice).

`scripts/test-course-network.mjs` checks each rule and runs 300 simulated learners on random routes (with test-outs): none
meets a word before it is learned, and every route reaches the end.

## Not yet

The app doesn't read plans yet: the map on screen (phase 1, step 6) puts these rules in front of learners. Until then the app
keeps Lexicommons' path.

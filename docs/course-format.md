# Course plans and places

How a course's Learn map is written down (strategy: "The Learn map"; decided with Rafael on 10 Dec 2026). The checks are in
`public/js/study/course-plan.js`; the build (`scripts/build-library.mjs`) runs them, so a plan with an error never reaches a server.

## The course plan: `library/courses/<language>.json`

One file per language (format abh-course, version 2, from 13 Dec 2026). It says which units the course has, how they hang
together and the path of each; the content (words, sentences, lessons, stories, speaking tasks) stays in the packs (`packs/`),
and the plan points to it. To reshape a course, edit this one file.

```json
{
  "format": "abh-course",
  "version": 2,
  "language": "it",
  "map": "italy",
  "units": [
    { "id": "ciao", "title": "Ciao!", "canDo": "Greet people, introduce yourself and ask how they are", "place": "roma", "needs": [],
      "path": [
        { "lesson": "it-a1/ciao" }, { "lesson": "it-a1/di-dove-sei" }, { "story": "it-a1/in-piazza" },
        { "lesson": "it-a1/molto-bene" }, { "speaking": "it-a1/presentati" }, { "speed": true }, { "test": true }
      ] }
  ],
  "removed": []
}
```

| Field | Meaning |
| --- | --- |
| `id` | Fixed for good: answers given in the unit stay attached to it. Lowercase letters, digits, dashes. |
| `title` | The unit's name. |
| `canDo` | Its goal in plain words: what a learner can do once its unit test is passed. |
| `place` | Where its dot sits: an id from the map's places list. Several units may share a place. |
| `needs` | The units it builds on. Empty only for the start. |
| `optional` | `true` for a dead end (extra words, verbs, places, knowledge); left out for a required unit. |
| `path` | Its stops, in order. Each stop is one of: `{ "lesson": "<pack>/<lesson>" }` (study), `{ "story": "<pack>/<story>" }` (input), `{ "speaking": "<pack>/<task>" }` (output), `{ "speed": true }` (fluency), `{ "test": true }` (the unit test, always last). |
| `removed` | Ids of units taken off the plan. An id is never reused. |

**What a change costs:** move a unit = change its `place`; reorder = change its `needs`; add = a new entry; remove = delete the
entry and put its id in `removed`. Progress belongs to ids, never to positions, so none of this loses anyone's answers.

**Done:** a unit is done when every stop of its path is done, its unit test last (Rafael, 13 Dec 2026: the whole path opens the
next places), or when it was tested out. A stop's progress is kept under its key: `lesson:<pack>/<lesson>`,
`story:<pack>/<story>`, `speaking:<pack>/<task>`, `speed:<unit>`, `test:<unit>`.

## Stories and speaking tasks in a pack

A pack holds them beside its lessons, so all content has one source.

```json
"stories": [{ "id": "in-piazza", "title": "In piazza",
  "lines": [{ "who": "Marco", "text": "Ciao, Giulia!", "means": "Hi, Giulia!", "words": [["Ciao,"], ["Giulia"]], "chunks": ["ciao"] }],
  "glossed": { "piazza": "square" },
  "questions": [{ "q": "Where does Marco meet Giulia?", "options": ["in a square", "at a bar"], "answer": 0 }] }],
"tasks": [{ "id": "presentati", "kind": "speaking", "prompt": "Introduce yourself to Giulia.",
  "parts": [{ "says": "greet her", "accept": ["ciao", "buongiorno", "salve"] }],
  "model": { "text": "Ciao, mi chiamo Rafael.", "words": [["Ciao,"], ["mi"], ["chiamo"], ["Rafael"]], "chunks": ["ciao", "mi-chiamo"] } }]
```

A line's and a model's `words` are written as a sentence's are (`[text, lemma]`, no lemma for a name or part of a phrase).
`glossed` lists a story's new words with their meaning: tappable, never tested. A task's `parts` say what the answer must
contain, each with the ways it may be said; any correct way passes (strategy: output tasks). A story has 1 to 6 questions,
`answer` being the right option's place.

## The checks

A plan is refused (and the build stops) when:

- not exactly one unit needs nothing (the start), or a unit needs a unit that isn't there, or the needs go in a circle;
- a required unit needs an optional one (an optional unit must stay a dead end);
- a unit has no can-do goal, or its path has no lesson, a speed round before any lesson, or doesn't end with exactly one unit test;
- (a word counts as used only in its plain form: *la mia auto*, not *l'auto*, so each needs one such sentence);
- a lesson has fewer than 8 or more than 12 new items (words, phrases, its pattern); a new item no sentence of the lesson uses;
  a new item that can't be practised in its own session (new items come in the order the sentences first use them, and a
  session may start anywhere, so each needs a sentence whose new items all came at or before it);
- a lesson's sentence, a story or a speaking task's model uses a word or phrase that isn't taught first: by an earlier stop of
  its unit or a unit it needs (directly or further back), so every route to a unit has taught its words;
- a story's new words aren't glossed, are more than 5% of its words, or a glossed word is taught already; a story outside the
  start unit takes fewer than a third of its words from earlier units;
- a place isn't on the map, a stop's content isn't in its pack or is in two units, two units share an id;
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

- **Done:** every stop of a unit's path is done, its unit test last, or it was tested out (keys: see Done above).
- **Open:** not done, and every unit it needs is done (the start always is). Everything else is **locked**; a test-out opens
  any unit at any time.
- **Next:** the first open required unit in the plan's order, else the first open optional one.
- **Placement** marks a set of units known: a unit and everything it builds on.
- **Learned** (where a lesson's wrong choices may come from): what the learner's own done units taught, plus the lesson itself.
- **A test-out** puts down every word, phrase and sentence of the unit as known (at a medium memory, checked soon in Practice).

`scripts/test-course-network.mjs` checks each rule and runs 300 simulated learners on random routes (with test-outs) through
a made-up course (`scripts/fixtures/synthetic-course.mjs`): none meets a word before it is learned, at any stop, and every
route reaches the end.

## On a device: the course file, `public/js/study/course-bundle.js` and `course.js`

The build serves each course as one file: the plan, its places and its outline (format `abh-course-file`, version 1), named by the
first 12 hex of the sha256 of its text, at `/library/courses/<language>/<version>.json`; the catalog names it
(`courses.<language>: { version, url }`). A device fetches it after the language's packs (`packs.js` sync), checks that its content is
its version and that it passes every check above against the packs here, and keeps it in `localStorage` (`lx.course.v1`), so the map
works offline. A file that fails is not kept, and the course kept before stays; a catalog without a course takes the kept one away.
Before it's used, a kept course is checked again (`courseFor`). `scripts/test-course-device.mjs` checks all of this on the real library.

## Where a learner is: `public/js/study/course-progress.js`

`courseProgress(course, { packs, stopDone, itemTier, testedOut })` gives each unit its state, its tier (80% rule, from its lessons'
words `w:` and phrases `c:`), its stops (each done or not, and ready or coming: only lessons are ready until milestones 3 and 4) and
its next stop, plus the unit to go on with and its next stop the app can play (a coming stop is passed over, so a learner is never
stuck). `scripts/test-course-progress.mjs` checks it on the made-up course.

## On screen: `public/js/study/course-now.js`, `learn-page.js`

`courseNow()` joins the kept course, the packs, the path's lessons and the learner's memory, and gives `courseProgress`'s answer
with how many of each lesson's new things are met. A stop other than a lesson is done when the evidence has a row for it (unit
`stop:<key>`, outcome `met`: `finishStop`), so it syncs with the rest; the unit test passed makes the unit done (it's the test-out too).
`learn-page.js` draws it as the Learn tab: the map (`learn-map-view.js`: each unit at its place, the view it opens on, zoom and pan
within the frame), a unit's panel, and the path view. A language without a course keeps Lexicommons' path page.

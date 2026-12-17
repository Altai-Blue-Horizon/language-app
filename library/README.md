# The app's library

What the app offers, beside the packs in `../packs/`. `node scripts/build-library.mjs <out>` checks it and builds the `/library/` the server holds.

- `ours.json`: the languages and packs the app offers.
- `courses/`, `places/`, `maps/`: a language's course plan, its places and its map's outline (`../docs/course-format.md`).
- `grammar/<lang>/`: a language's shared grammar, each version under its content's name; `catalogue-seed.json` names the one in use.

Lexicommons' other languages, its Dutch word list and its books are parked: `../parked/foreign-courses/`.

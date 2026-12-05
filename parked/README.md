# Parked features

Lexicommons features that the app doesn't use yet. Each one is kept here with its code and its tests, so it can come back when its phase comes, instead of being rebuilt. The app never loads anything from this folder. Rule and approved list: `AGENTS.md` (engineering rules) and `docs/decisions.md` (4 Dec 2026).

**How a parked feature is kept:**

- Its own files, at the path they had in the app (e.g. `cloud-storage/public/js/storage.js` was `public/js/storage.js`).
- `wiring.patch`: the changes to the app's other files that took it out (menu rows, links, imports). Applied in reverse (`git apply -R`), it puts the wiring back; the app will have changed in between, so expect to fit it by hand.
- Its tests, under `scripts/` in its folder; they come back with it.

**Bringing one back:** propose it to Rafael first; move its files back, re-apply its wiring, run all tests, check the app in the browser; then remove its line below.

| # | Feature | Folder | Comes back | Parked |
| --- | --- | --- | --- | --- |
| 12 | AI: ask your AI, own key, the AI tab, practice with AI, connecting an AI | – | Phase 6 | not yet |
| 13 | Push reminders | `reminders/` | Phase 4, on our server | 4 Dec 2026 |
| 14 | Book reader and library: books, woven texts, highlights | – | Phase 6 (stories) | not yet |
| 15 | Anki import | `anki/` | Phase 6 (own word lists) | 4 Dec 2026 |
| 16 | Community and Explore | – | Not in the strategy; decided later | not yet |
| 17 | On-device translator | – | Not in the strategy; decided later | not yet |
| 18 | Whisper (speech recognition on the device) | stays in place, inactive | When a Kazakh recognizer is tested (phase 3) | not parked (Rafael, 4 Dec 2026) |
| 19 | Pricing page | `pricing/` | As "Support us", later | 4 Dec 2026 |
| 20 | Cloud storage (Google Drive, Dropbox, OneDrive) | `cloud-storage/` | No plan: progress goes with the account | 4 Dec 2026 |
| 21 | Admin feature flags and "see as learner" | `admin-tools/` | With our server | 4 Dec 2026 |
| 22 | The other ~115 languages' course files | stay in place, not published | One language at a time, when Rafael wants it | moved to step 5 (Rafael, 4 Dec 2026) |
| 23 | Lexicommons' old server (`src/`) | `server/` | Model for our server in step 4 | 4 Dec 2026 |

## 20 – Cloud storage

Learners could sync their progress through their own Google Drive, Dropbox or OneDrive. Taken out on 3 Dec 2026 (commit `caf98d0`): sync now goes only through the learner's account. Settings → Sync across devices shows the account sync and Sync now. No test of its own was in the app (the server's storage routes stay with `src/` until it is parked).

## 19 – Pricing page

Lexicommons' page with its plans and prices (`public/pricing.html`). The app is free; the page comes back reworked as "Support us" (donations with cosmetic goodies only, as the strategy says). Nothing in the app linked to it, so it has no `wiring.patch`. Lexicommons' old server (`src/app.ts`, `src/gate.ts`, `src/flags.ts`) and two of its browser checks (`scripts/flags-check.mjs`, `scripts/gate-check.mjs`) still name it; they are parked with the server (item 23).

## 21 – Admin feature flags and "See the app as a learner"

Two admin-only tools in Settings → Admin. Feature flags (`settings-flags.js`) turned features the server holds back on or off for previews; it needs Lexicommons' server (`/api/admin/flags`, `src/flags.ts`). "See the app as a learner" was a switch hiding what only an admin sees. Their two rows, the flags page's route and its wording (`settings.flags.*`, `settings.admin.flags`, `settings.admin.learnerView*`) are in `wiring.patch`. The learner view itself (`shell/sharing.js`) stays, since the AI and community code read it; it stays as it was last set. Three browser checks (`admin-ui-check`, `own-pack-check`, `privacy-check`) still use the switch; they are adapted in step 5.

## 15 – Anki import

Reading Anki decks (.apkg, .colpkg) into a pack of yours (`public/js/anki/`: its zip and SQLite readers, run in a worker, and the import page `#study/import`). Its tests: `scripts/test-anki.mjs` (needs `fixtures/anki-decks.mjs`, which stays because the server's test uses it too) and the browser check `scripts/anki-check.mjs`. Taken out with it: the "Add an Anki deck" button under Study → Your packs, its row in Settings → Packs, on Add your own pack and in Explore → Yours, and their wording; all in `wiring.patch`. Plain-card packs (a deck's front and back) stay in the app: the packs need that code too. Its two libraries (`public/vendor/anki/`: sql.js and fzstd) stay where they are until the old server is parked (item 23), because the server's test builds its test decks with them (`scripts/fixtures/anki-decks.mjs`).

For later (Rafael, 4 Dec 2026): own word lists should also come in from Excel (.xlsx), CSV, and cells copied from a spreadsheet. An .xlsx file is a zip of XML, so this folder's zip reader (`anki/zip.js`) is the place to start.

## 13 – Push reminders

Notifications on the phone (study reminders, the streak at risk), sent by the server (Lexicommons' `src/reminders.ts`, `src/webpush.ts`, parked with the server, item 23). The app's side: `push.js` (subscribing, the device's report) and Settings → Reminders (`shell/settings-reminders.js`); tests `scripts/test-reminder-turn-on.mjs` and the browser check `scripts/push-check.mjs`. Taken out with it (`wiring.patch`): the Reminders row and page in Settings, the "Want a reminder?" step after the first finished session (Done now goes straight out), Home's "Reminders are paused" card, the service worker's notification handling, and their wording, styles and design-page demos.

## 18 – Whisper (not parked)

Whisper, speech recognition that runs on the device (`public/js/speech/whisper.js`, `whisper-worker.js`, `models.js`, `store.js`, and the libraries in `public/vendor/transformers/` and `public/vendor/ort/`), is woven into the speech module that stays. Parking it would mean rebuilding that module, so Rafael chose (4 Dec 2026) to leave it in place. It is inactive on its own: it needs its model files on the server (`store.siteHasModels`), which our hosting doesn't have, so the app never offers it and uses the phone's own recognizer. It is parked or switched on in phase 3, when speech recognition for Kazakh is tested.

## 22 – The other languages (moved to step 5)

The other languages' packs, notes, grammar and picture-word lists are tied together (`library/pictures` word lists per language, `library/catalogue-seed.json`, one grammar index for all languages) and about 15 tests use single packs of them (Thai, Cantonese, Japanese, Russian, Spanish, German, French and others). Parking them now would mean cutting those indexes and adapting the tests, so Rafael decided (4 Dec 2026) to do it in step 5 instead: our own catalogue, the list of courses our server offers, will hold Italian and Kazakh only, so the language picker shows only those two. Until then the files stay where they are, unseen by learners, and the tests keep using them.

## 23 – Lexicommons' old server

The Cloudflare Worker that was Lexicommons' backend: `src/` (TypeScript), its 31 database migrations, `wrangler.jsonc` and `tsconfig.json`, its local tooling (`scripts/local.mjs` and the seed scripts, the sign-in stand-ins, the VAPID and billing helpers, the fixtures `worker-env.mjs`, `local-r2.mjs`, `overload-server.mjs`, `anki-decks.mjs`) and its tests: 52 files in `server/scripts/`. It is the model for our own backend (the `abh-learn` plugin, step 4): its tests are the checklist of behaviour to keep (accounts, sessions, limits, account sync, clears, error and bug reports, ...).

Split, not moved whole (the app's half stays in `scripts/`, the server's half is here under the same name): `test-errors` (cleaning stays; storing, counting and alerts here), `test-grammar` (the server's check against the library's revision here), `test-sync` (the pack relay's missing-copy case and the clears limit here; the app's clearing tests now run against `scripts/fixtures/clears-account.mjs`, the account's clears rules in plain JavaScript, which our backend must keep), `test-install` (the check against the server's routes here; the app now checks that progress is kept with the account), `test-shape-marks` (the pack guide's examples here), `test-refusal-words` (the check of every code the server sends here; the sign-in pages' rule stays). `test-i18n` no longer reads the server's pages; their wording (`core.notFound.*`, `core.computer.*`) went with them.

Notes for bringing parts back:

- Paths: the parked code still points where it was (`../public/js/...` from `src/`), so run it from a copy put back at the repository's root.
- `src/startup-images.ts` moved to `scripts/startup-images.ts`, since the app's icon build uses it; `src/pages.ts` still imports it from its old place.
- `package.json`: its commands for the server (`local`, `dev`, `deploy`, `typecheck`, `db:migrate`) are gone; its packages for the server (hono, wrangler, the MCP and OAuth libraries) stay listed until a fresh `package-lock.json` can be made (it needs the npm registry, which Claude's workspace can't reach): step 4, when our own build is set up.
- The browser checks (`scripts/*-check.mjs`) still start this server; they are reviewed in step 5 (see `docs/decisions.md`).

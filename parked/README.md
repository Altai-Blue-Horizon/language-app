# Parked features

Lexicommons features that the app doesn't use yet. Each one is kept here with its code and its tests, so it can come back when its phase comes, instead of being rebuilt. The app never loads anything from this folder. Rule and approved list: `AGENTS.md` (engineering rules) and `docs/decisions.md` (4 Dec 2026).

**How a parked feature is kept:**

- Its own files, at the path they had in the app (e.g. `cloud-storage/public/js/storage.js` was `public/js/storage.js`).
- `wiring.patch`: the changes to the app's other files that took it out (menu rows, links, imports). Applied in reverse (`git apply -R`), it puts the wiring back; the app will have changed in between, so expect to fit it by hand.
- Its tests, under `scripts/` in its folder; they come back with it.

**Bringing one back:** propose it to Rafael first; move its files back, re-apply its wiring, run all tests, check the app in the browser; then remove its line below.

| # | Feature | Folder | Comes back | Parked |
| --- | --- | --- | --- | --- |
| 12 | AI: ask your AI, own key, the AI tab, practice with AI, connecting an AI | `ai/` | Phase 6 | 5 Dec 2026 |
| 13 | Push reminders | `reminders/` | Phase 4, on our server | 4 Dec 2026 |
| 14 | Book reader and library: books, woven texts, highlights | `reader/` | Phase 6 (stories) | 5 Dec 2026 |
| 15 | Anki import | `anki/` | Phase 6 (own word lists) | 4 Dec 2026 |
| 16 | Community and Explore | `community/` | Not in the strategy; decided later | 6 Dec 2026 |
| 17 | On-device translator | `translator/` | Not in the strategy; decided later | 5 Dec 2026 |
| 18 | Whisper (speech recognition on the device) | stays in place, inactive | When a Kazakh recognizer is tested (phase 3) | not parked (Rafael, 4 Dec 2026) |
| 19 | Pricing page | `pricing/` | As "Support us", later | 4 Dec 2026 |
| 20 | Cloud storage (Google Drive, Dropbox, OneDrive) | `cloud-storage/` | No plan: progress goes with the account | 4 Dec 2026 |
| 21 | Admin feature flags and "see as learner" | `admin-tools/` | With our server | 4 Dec 2026 |
| 22 | Lexicommons' other languages: their course files, grammars, notes, the Dutch word list and the books | `foreign-courses/` | One language at a time, when Rafael wants it | 17 Dec 2026 (Rafael) |
| 23 | Lexicommons' old server (`src/`) | `server/` | Model for our server in step 4 | 4 Dec 2026 |
| 26 | Lexicommons' extra pages: the try-out without an account (/try/), the design-system gallery (/design/), the edge swipe test (/edge-test/) | `demo-pages/` | Not planned | 10 Dec 2026 (Rafael) |
| 25 | The public front page (Lexicommons' home page: its videos, facts and claims) | `front-page/` | Not planned: the NGO's website presents the app | 10 Dec 2026 (Rafael: the address opens the app) |
| 24 | Tinta, Lexicommons' character (the ink drop), and its splash | stays in place, inactive (`lx/ui.js` CHARACTER_SHOWN, `lx/theme-boot.js` CHARACTER_SPLASH) | When our own mascot comes (phase 4), in the same place | 10 Dec 2026 (Rafael: the drop off every screen, the NGO's mark at loading and sign-in) |
| 27 | Explore and packs: Explore, the grammar's pages, Add your own pack, Your packs, a pack's page, editing one | `packs-and-explore/` | Own word lists: phase 6; the grammar with the Grammar hub | 17 Dec 2026 (Rafael) |
| 28 | More ways to study: each game by itself, Choose the games and each game's settings, the quick session, study a topic, choose your concepts | `more-ways/` | Not planned: the hubs replace it | 17 Dec 2026 (Rafael) |
| 29 | The sample learner (an admin's made-up learner), and the try-out's leftovers | `sample-learner/` | Not planned | 17 Dec 2026 (Rafael) |
| 30 | Lexicommons' word drawings (739) and their little animations | `word-drawings/` | Not planned: ARASAAC's pictures replaced them | 17 Dec 2026 (Rafael) |
| 31 | The old tabs: Practice (Home, its cards, the tier card), Learn (the map, lessons and their stops, Find your level), Me (your words and statistics), the old 8 tiers, the streak's page, the old learning engine's sessions and its Study settings | `old-tabs/` | Not planned as such: the hubs replace them; their lessons' content lives on as the word sets | 18 Dec 2026 (Rafael) |

## 22, 27–30 – The clean-up of 17 December 2026

Rafael (17 Dec 2026): "There are a lot of old relicts of the former version. Please no patchwork." He approved parking these five parts now;
the old Practice tab, lessons, Me tab, tiers and streak follow at the switch (launch plan, step 7). The five share files, so one patch holds
every change to the app's other files and tests: `wiring-cleanup-2026-12-17.patch`. Each folder also has what was cut out of shared files:
`wording-removed.txt`, `styles-removed.css`, `parts-removed.txt`, and short `.js` files that name where they came from.

What a learner sees: no Explore row on Me, no "More ways to study" on Learn, no Games in Settings → Study, no "Choose the games" button in a
session. Their old addresses open the tab they were under. Before a language's course has arrived, Learn says it is on its way (or couldn't
be downloaded). Settings → Admin keeps the first run and the sound test.

- **27:** `shell/settings-packs.js` held the language page too; that is now `shell/settings-language.js`. The packs you made stay on your
  device and in your account (`study/packs.js`, `pack-changes.js`, `pack-authoring.js` stay: they also load and check our own course), there
  is only no page for them now.
- **28:** the old learning engine still knows the games' settings (`study/settings.js`) and plays every game; a choice made before stays until
  Settings → Study → Reset study settings. Both go with the old engine at the switch. A choice of concepts (`lx.study.focus.v1`) is no longer
  read, so it can't narrow a session nobody can widen again.
- **29:** `study/sample-mode.js` gave every store a second name while the sample or the try-out was on; the stores now simply have their
  names, the same as before, so no learner data moves. The made-up learner itself is a testing tool now (`scripts/sim/sample-learner.mjs`).
- **30:** `study/pictures.js` was rewritten for ARASAAC's pictures alone. The drawing of a phone on Home's "Add to your Home Screen" card is
  no word's picture and stays (`public/icons/install-phone.svg`). The rules for drawings still hold our symbols (`scripts/art-rules.mjs`).
- **22:** the app never published these files. About 35 tests of the old learning engine still study with them, so they read them from here,
  through one helper (`scripts/fixtures/courses.mjs`); they are parked with the engine at the switch. `packs/` and `library/` now hold only
  what the app offers: Italian A1 and the small Kazakh starter.

Left in place on purpose: the languages' own rules and names (`public/js/lang/`) and the flags, which the first run, Settings → Language and
the checks read; the small Dutch starter inside the app (`public/js/packs/`), which is what the old engine's content is before any
course arrives (it goes with the engine; since this clean-up it no longer puts Dutch in Settings → Language); Lexicommons' browser checks (`scripts/*-check.mjs`), which nothing runs.

## 26 – The extra pages

Three of Lexicommons' pages on the app's address, which still showed its name and the drop: the try-out without an account (`try/`,
`js/try/`, `css/try.css`), the design-system gallery (`design/`, `js/design*.js`, `css/design.css`, opened from Settings → Admin) and the
edge swipe test (`edge-test/`, also in Admin). Rafael (10 Dec 2026) parked all three; the admin sound test stays. With them, their browser
checks (`try-check.mjs`, `design-check.mjs`). `wiring.patch`: the two Admin rows, and the gallery's state in
`scripts/fixtures/i18n-areas.json` (i18n-walk's walk of /design/). The try-out's own storage rule (`study/sample-mode.js`) was
parked with the sample learner (29).

## 25 – The front page

Lexicommons' public home page at the address's start (`public/index.html`), its script (`js/site.js`), its words (`js/i18n/en/site.js`, the
"site" area), its videos and drawings (`icons/site/`), the script that wrote its facts into it (`scripts/site-facts.mjs`) and its check
(`scripts/site-clips-check.mjs`). Rafael (10 Dec 2026): the address opens the app (`scripts/deploy/app-test.htaccess`, and
`scripts/wp-local-router.php` on this computer); the NGO's website is what presents it. `scripts/test-site-pages.mjs` as it was (the home
page's half included) is kept here; the app's copy now checks the sign-in page alone. `wiring.patch`: the "site" area taken out of
`i18n/en/index.js` and the service worker's shell, and the launch-image tags written into `app/index.html` only. `css/site.css` stays
for Privacy and Terms, and `js/site-facts.js` for the first run's lesson counts.

## 24 – Tinta, the ink drop

Lexicommons' character: an ink drop drawn live on Home, on the path, in sessions (reactions), in celebrations and on the share card, and
the splash that played on the installed app's first open of the day. Rafael (10 Dec 2026) took it off every screen: the app is Blue
Horizon, with the NGO's mark at loading, at sign-in and on the share card, and the drop's other places stay empty until our own mascot
comes. Its code stays where it is (`public/js/character/`, and every caller of `ui.character()`), as Whisper does (item 18), because
much of the app is laid out around its place and our own mascot will take that same place: `ui.character()` gives an empty, hidden
placeholder while `CHARACTER_SHOWN` is false, nothing of its drawing is loaded, and no splash plays (`CHARACTER_SPLASH`). The splash's
first frame (app/index.html, the iOS launch images) is the NGO's mark. Its browser checks (`tinta-*-check.mjs`, `splash-check.mjs`) still
expect the drop; they are reviewed with the mascot.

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

Split, not moved whole (the app's half stays in `scripts/`, the server's half is here under the same name): `test-errors` (cleaning stays; storing, counting and alerts here), `test-grammar` (the server's check against the library's revision here), `test-sync` (the pack relay's missing-copy case and the clears limit here; the app's clearing tests now run against `scripts/fixtures/clears-account.mjs`, the account's clears rules in plain JavaScript, which our backend must keep), `test-install` (the check against the server's routes here; the app now checks that progress is kept with the account), `test-shape-marks` (the pack guide's examples here), `test-refusal-words` (whole again here since 7 Dec 2026, see below). `test-i18n` no longer reads the server's pages; their wording (`core.notFound.*`, `core.computer.*`) went with them.

Added 7 Dec 2026 (Rafael's yes): the server's sign-in pages' own scripts, loaded by nothing once our sign-in page replaced them
(`public/login/`, decided 7 Dec): `public/js/login.js` (passkeys, Google and GitHub), `public/js/login-recover.js` (getting back in
by email code) and `public/js/refusal-words.js` (their error words), with their tests: `scripts/test-refusal-words.mjs` (its two halves
joined again) and the browser check `scripts/signin-check.mjs`; the line for `login.js` in `scripts/test-retry.mjs` was cut. Passkeys
come back "later, as an option" (strategy); `vendor/simplewebauthn/` stays, since Settings' passkey row still imports it.

Notes for bringing parts back:

- Paths: the parked code still points where it was (`../public/js/...` from `src/`), so run it from a copy put back at the repository's root.
- `src/startup-images.ts` moved to `scripts/startup-images.ts`, since the app's icon build uses it; `src/pages.ts` still imports it from its old place.
- `package.json`: its commands for the server (`local`, `dev`, `deploy`, `typecheck`, `db:migrate`) are gone; its packages for the server (hono, wrangler, the MCP and OAuth libraries) stay listed until a fresh `package-lock.json` can be made (it needs the npm registry, which Claude's workspace can't reach): step 4, when our own build is set up.
- The browser checks (`scripts/*-check.mjs`) still start this server; they are reviewed in step 5 (see `docs/decisions.md`).

## Look editor – Make it yours (`look-editor/`, 7 Dec 2026)

Rafael, 7 Dec 2026: learners choose from ready-made themes; the free editor is parked "for now", and may come back for admins to design our own themes. It was Settings → Appearance → Make it yours and the pages behind it: Colors (every color, fonts and corners), Images (the background and each section's own), Custom CSS (with any token and the parts reference), Your themes (the list, importing a theme file, recent looks) and each theme's own page (name, base, duplicate, share, delete). Nothing moves whole: the pages were in `shell/settings.js` and their parts in `lx/appearance.js`, so `look-editor/wiring.patch` holds every line cut (applied in reverse it puts them back; it also holds the line that puts the NGO's themes first in the picker, to keep). Their old addresses now open Appearance.

Left in place on purpose:

- The admin's design system page (`/design/`, Settings → Admin) keeps its editor panel (`buildAppearance`: colors, custom CSS, images, share, recent looks, start over), and with it the parts of `lx/appearance.js` it uses.
- The theme engine (`lx/theme.js`) can still hold themes of yours, and Appearance still shows a "Yours" row when there are any (made on the design page, or synced from another device): your look travels with the account (`lx/look-account.js`).
- The editor pages' styles in the CSS, which match nothing now.

## 14, 17 and 12 – The reader, Translate and the AI (parked together)

The three lean on each other (the reader's books feed Translate and the AI; the AI practices from the reader), so they were parked in one step. Shared by the three, at the top of `parked/`:

- `wiring-ai-reader-translator.patch`: every change to the app's other files and to the tests in that step, in one patch (the three touch the same files: Home, the shell, Settings). Applied in reverse it puts all three back; to bring back only one, take its hunks.
- `parts-removed.txt`: the 57 parts taken out of the theming list (`lx/parts.js`, `THEMING_SURFACE_VERSION` 3 → 4) and the styles cut with them (in the patch).
- `wording-removed.txt`: the 163 English wording lines only their screens used, under their files.

What changed for a learner: no Read, Translate, AI or Practice anywhere; their old addresses (`#read`, `#ai`, `#practice`, `#today/translate`) open Home. Home's cards keep only "Add to your Home Screen"; with nothing new to study Home says "There's nothing new to study right now." with "Find more in Explore" (it offered a book before). Settings: Layout keeps density and cards; Your data no longer lists or deletes texts and practices; Downloads lists Whisper and the recordings; Sync says "Your progress and your packs are kept with your account". The tab bar is unchanged (Home, Study, Knowledge, Explore).

Left in place on purpose:

- `read/bank.js` (your words, synced as `word-bank`) and `read/book-format.js` (the text tools the languages, the word lists and the interface use). Their test `scripts/test-word-bank-sync.mjs` is the word-bank half of Lexicommons' `test-reader-sync.mjs`.
- The design system's builders for these parts (`lx/ui.js`: book tiles, the AI card, requests, chat) and the parts they build, still listed in `lx/parts.js`.
- `sync.js ACCOUNT_KINDS` still names the reader's kinds (`highlights`, `reading-place`, `texts`): it mirrors what Lexicommons' server accepts, so it is decided with our own backend (step 4).
- A few style selectors name a parked part inside `:is()` or `:not()` (e.g. `.lx-ai-body`, `.lx-today-translate`): taking an alternative out of those changes which rule wins, so they stay; they match nothing.
- `look-sync.js` keeps its AI pace; the app now tells it no AI is connected, so it checks at the quiet pace. (`pack-inbox.js` went to `ai/` on 7 Dec 2026: see 12.)

### 12, added 7 Dec 2026 – The pack relay (`ai/public/js/study/pack-inbox.js`)

Parked with the AI on Rafael's choice of option A for question 3 (`docs/backend-api.md`): the relay carried your AI's changes to every device, and the app sent your own pack edits, Undo and deletes through it. Now your own changes are made on the device (`study/pack-changes.js`, new) and reach your other devices through the account's copy (sync kind `packs`), as progress does. With it: the three relay tests of `scripts/test-sync.mjs` (in `ai/scripts/test-sync.mjs`, the split's relay half), the relay's lines in `scripts/test-retry.mjs`, the app's start of the inbox and its toasts (`shell/main.js`), the "On your other device" group of Your packs (packs your AI made elsewhere), and the edit page's line on a shared pack's Explore version. `packs.js` keeps its relay hooks (`setRelayLatest`, `setRelayAsk`, `through`) for the relay's return.

The look's relay went the same way the same evening (`ai/public/js/lx/look-sync.js`): it kept your themes and the look in use on Lexicommons' server through its own calls (`/api/look`, `/api/themes`, `/api/look/images`), so your AI could change them over MCP. Your look now travels in the account's copy (`lx/look-account.js`, new: kind `look`, and its pictures as blobs `look-image`), checked on each device by the app's own rules; the server stores it without reading it. With it: `test-retry`'s lines for it (its poll rule kept, with no poll to check until the relays come back), `shell/look-watch.js` starting it, and `theme.js`'s wait for it before making an old look a theme. `theme.js` keeps the library fields only the relay used (`rev`, `synced`, `syncedDeleted`, `account`). Browser checks that use it (`theme-check`, `poll-pace-check`, `overload-check`) are reviewed in step 5. `deviceLabel` moved from `lx/look-sync.js` to `lx/device-label.js` (the parked inbox's import changed with it). Browser checks that start the inbox (`packs-check`, `pack-edit-check`, `sync-check`, `poll-pace-check`, ...) are reviewed in step 5 with the others.

### 14 – Book reader and library (`reader/`)

Read and the reader (`public/js/read/` but `bank.js` and `book-format.js`; `read.css`, `reader.css`; the design page's library), Explore's books (`public/js/explore-books.js`, was `explore/books.js`; `explore-books-wiring.txt`), Home's book card (`home-cards-book.js`), Settings' texts rows (`settings-reader.js`), the sample learner's reading (`sample-learner-reading-and-talk.js`), Home's reading and practice code (`today-cuts.js`). `read/catalogue.js`, the open library's catalog rules, came with it, since only Read used it; our own catalogue (step 5) decides whether it comes back. Tests in `scripts/`: catalogue, cover-svg, paste-language, read-store, readable, search, woven-tint, reader-sync, and the reader halves of book-format (`test-book-format.mjs`), grammar and reading-hides (the `.txt` notes).

### 17 – Translate (`translator/`)

Home's Translate and its full on-device translator (`public/js/translate/`, `vendor/bergamot/`, `translate.css`, its wording file, Settings' translator page), the translators' rows in Downloads (`settings-downloads-translator.js`), its builders and design demos (`know-ui-translate.js`, `design-know-translate.js`). Its test: `scripts/test-translate.mjs`.

### 12 – The AI (`ai/`)

The AI tab, connecting an AI, requests, your own key, the in-app AI, Practice (`public/js/ai/`, `public/js/practice/`, `shell/layout.js`, `app/key/`, `practice.css`, the design pages), the "…" ask menus (`ask-menus.js`), Home's AI card (`home-cards-ai.js`), Settings' AI parts (`settings-ai.js`: Layout's switches, Ask your AI, deleting practices), "With your AI" on Add your own pack and "Made by your AI" in Explore → Yours. Tests in `scripts/`: practice, inapp-ai, requests, and the AI halves of own-patterns, placement, activity-names, retry and sample-learner. It needs a server (Lexicommons' was parked, item 23): it comes back with ours.

## 16 – The community (`community/`)

Everything in Explore that came from Lexicommons' community server (its server is parked too, item 23), parked on 6 Dec 2026 with Rafael's choice of the plain Explore (option A):

- `public/js/explore/explore.js` as it was: Explore's home (topics, search, the starter pick, shelves, other learners), a pack's page (Add, Like, Copy, Report, versions, corrections), topics, browsing, sharing a pack, the sharing terms, Yours and counter-notices, following packs. Also `home-data.js`, `requests.js` (the request board), `terms.js`, `suggest-way.js` (Knowledge's "Suggest a better explanation"), `shell/sharing.js` (who may publish) and `study/starter-note.js` (the starter lessons' "Tell us" line, which opened a pack's page).
- `public/js/explore/grammar.js` as it was: the shared grammar from the server, with suggestions, likes and reports.
- `wiring.patch`: every change to the app's other files and the tests in this step; `wording-removed.txt`: the 123 English wording lines only these pages used; `scripts-cuts.txt`: the two tests' lines.

What stays and what a learner sees: Explore's home is two rows, the language's grammar (when this device has one) and Add your own pack; the old addresses of the parked pages open it. The grammar's pages are new, small and read the grammar that ships with the app (`explore/grammar.js`, `explore/explore.js`); they keep the old pages' order, words and pattern page but have no suggestions. Study's "More lessons" page keeps what it showed with sharing off ("Find packs in Explore"); its row on the path lost its line "Ask for them, or share what you've made"; Settings' name sheet says "Only you see it, on your account."; Admin no longer has Share and Ask for it. Our library's packs come to Explore in step 5.

Left in place on purpose: `study/packs.js` still fetches a followed pack's fixes from the community (`/api/community/items/<id>/fixes`) and the pack relay had `sharedFromHere` (the relay itself is parked with the AI since 7 Dec 2026). Knowledge's idea sheet keeps its `extra` option (a caller's own row at its foot), now unused. The browser checks of these pages (`community-check`, `explore-*-check`, `grammar-suggest-check`, `requests-check`, `sharing-check`) are reviewed with the others in step 5.


## 31 – The switch of 18 December 2026

Rafael (18 Dec 2026), asked whether to park the old Practice tab, lessons, Me tab, old tiers and streak now or after Map and Statistics: "Switch
now". The app has three tabs, Map, Vocabulary and Statistics, and the profile (Settings' first page). What was cut out of files that stay:
`old-tabs/public/js/shell/settings-study-removed.js` (Study settings, the streak's value), `welcome-placement-removed.js` (the first run's
Find your level), `wording-removed.txt`; the browser tests of the old screens are in `old-tabs/tests/e2e/`.

**Not moved yet:** the app no longer loads these 60 files (nor do phones keep them: public/sw.js), but they still sit at their places,
because about 80 tests of the old engine read them and each must be moved or adapted with care (AGENTS.md: tests are adapted, never simply
deleted). Moving them, with those tests, is the next step:

- `public/js/character/rig/inkdrop/today-throw.js`
- `public/js/character/stand.js`
- `public/js/know/activity-names.js`
- `public/js/know/cards-more.js`
- `public/js/know/cards.js`
- `public/js/know/celebrate.js`
- `public/js/know/celebration-ui.js`
- `public/js/know/concept.js`
- `public/js/know/everyday-page.js`
- `public/js/know/home-cards.js`
- `public/js/know/ideas-page.js`
- `public/js/know/page.js`
- `public/js/know/pile.js`
- `public/js/know/practice-extras.js`
- `public/js/know/share-card.js`
- `public/js/know/streak-days.js`
- `public/js/know/tier-card.js`
- `public/js/know/time-page.js`
- `public/js/know/today-pose.js`
- `public/js/know/today.js`
- `public/js/know/ui.js`
- `public/js/know/week-page.js`
- `public/js/know/week-tinta.js`
- `public/js/know/words-page.js`
- `public/js/lang/common-words.js`
- `public/js/lang/form-concepts.js`
- `public/js/lang/subjects.js`
- `public/js/lx/shapes.js`
- `public/js/lx/stop-art.js`
- `public/js/lx/tier-art.js`
- `public/js/lx/tier-badge.js`
- `public/js/shell/settings-streak.js`
- `public/js/shell/study.js`
- `public/js/study/after-answer.js`
- `public/js/study/attribute.js`
- `public/js/study/concept-picture.js`
- `public/js/study/concept-shape.js`
- `public/js/study/course-network.js`
- `public/js/study/course-now.js`
- `public/js/study/course-progress.js`
- `public/js/study/deck-steps.js`
- `public/js/study/deck.js`
- `public/js/study/gap-marks.js`
- `public/js/study/ladder.js`
- `public/js/study/learn-map-view.js`
- `public/js/study/learn-more.js`
- `public/js/study/learn-page.js`
- `public/js/study/learn-senses.js`
- `public/js/study/lesson-summary.js`
- `public/js/study/path-layout.js`
- `public/js/study/path-page.js`
- `public/js/study/placement.js`
- `public/js/study/plan.js`
- `public/js/study/rule-examples.js`
- `public/js/study/session.js`
- `public/js/study/stop-page.js`
- `public/js/study/stop-rules.js`
- `public/js/study/subjects.js`
- `public/js/study/typed.js`
- `public/js/study/warm-idle.js`

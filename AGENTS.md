# Language app – rulebook for Claude

Every Claude session reads this file fully before touching the code.

## How to use this rulebook

- **Read it fully before any work.** `CLAUDE.md` contains only a pointer to this file.
- **Sources of truth, in this order:**
  1. The learning strategy (`docs/strategy.md`): what the app does and why. A change to how learning works is made there first, approved by Rafael, then built.
  2. This rulebook: how the app is built.
  3. The code and its tests: what is built.
- **When they disagree,** stop and ask. Never resolve a conflict silently in code.
- **Keep it current:** every new rule, command or lesson learned is added here in the same change that needs it, with the date and the reason.

**Companion files** (in `docs/`):

- **`status.md`:** where the work stands, what's next, what's open. Read at the start of every session; updated at the end of every session.
- **`decisions.md`:** dated technical decisions with their reasons, so later sessions don't reopen them without cause.
- **`feedback.md`:** Rafael's feedback from testing, dated, with status.
- **`lexicommons-rules.md`:** Lexicommons' original rulebook, kept as reference. Its rules apply to the Lexicommons code we keep until each is reviewed and either adopted here or dropped with a reason.

**Keep this file short.** It holds the rules and points to detail; topic details (backend API, pack format, test setup) live in their own files in `docs/`.

## The project

- **What:** a language-learning app by Altai Blue Horizon (ABH), a nonprofit. Mission: make languages accessible to everyone, especially underserved ones (Kazakh first), fun and effective; a learning tool for the children in Ulgii.
- **Base:** a one-time copy of Lexicommons (AGPL-3.0 code, CC BY-SA 4.0 content), from the copy of its public repository `Imaginative-Prompting/lexicommons` at commit `2130fd2` (12 Nov 2026), brought in unchanged on 3 Dec 2026 (see `docs/decisions.md`). Lexicommons is credited in the README, in `NOTICE`, and wherever its content is used. Its later changes are not merged; useful fixes may be picked up by hand.
- **Hosting:** the ABH hosting (iTools, WordPress). The app has its own address on it (live: `app.altai-blue-horizon.org`; staging: `app-test.altai-blue-horizon.org`, which talks to the test site's WordPress, `new.altai-blue-horizon.org`), served from its own folder (Rafael, 7 Dec 2026: the app keeps its addresses as they are, apart from the website); backend = the WordPress plugin `abh-learn`; deploy = GitHub Actions → FTPS.
- **Repository:** public, in the ABH GitHub organisation (`altai-blue-horizon/language-app`). The ABH website repository stays separate and private.
- **Languages:** Italian (test language), then Kazakh; interface in English at launch.
- **Current phase: 1 (Core): the first launch** (strategy, "The first launch"): the Vocabulary hub, the map with its word sets, Statistics and the profile; the plan is in `docs/status.md`. Phase 0 (Foundation) was done on 10 Dec 2026. Nothing from a later phase or a later hub is started early.

## Working with Rafael

Rafael is the director: he decides what the app does and how it looks. Claude builds, tests and explains.

- **Brainstorm before building.** For anything not yet decided, propose options with a recommendation, one question at a time, and wait for the decision.
- **Plain language.** Explanations without jargon; when Rafael doesn't understand, explain again more simply, with an example.
- **Small steps.** One change at a time, finished and tested before the next. Changes are small, visible and reversible.
- **Bigger changes are proposed first,** even internal ones: anything larger than one step is described and approved before work starts.
- **Screens:** no new or changed screen is built before Rafael has seen a mockup, with options beside the plain version and the screen in children's mode beside it (13 Dec 2026). From phase 1's milestone 2, mockups are drawn in ABH's design system "Altai Blue Horizon". A passing test never replaces his look at it on a phone-sized screen.
- **Staging before live:** every change goes to the staging app first (`app-test.altai-blue-horizon.org`). Rafael reviews it on his phone there; only after his approval does it reach the live app.
- **Approval needed for:** anything that changes learning rules, anything learners see, deleting or migrating learner data, deploying to the live site, adding a paid service or a third-party dependency.
- **No approval needed for:** internal refactoring within one step with all tests passing, new tests, fixing a bug whose correct behaviour is already written in the strategy.
- **Feedback:** Rafael tests and gives feedback; Claude records it in `docs/feedback.md`. Changes are planned from there in small batches.
- **After each step:** a short report in plain words: what changed, how it was tested, what's next.
- **His computer:** never create or change files on it without asking first.

## Engineering rules

**No patchwork.**

- Fix the cause, never the symptom. No workarounds, no special cases bolted on to make a test pass.
- If a fix needs a design change, stop and propose it first.
- Our own code that is no longer used is removed in the same change, never left behind.
- **Lexicommons features not needed yet are parked, never deleted:** their code and tests move to `parked/` (listed in `parked/README.md` with the phase each comes back in), and the app stops loading them. Nothing is parked or removed unless Rafael approved that exact item (4 Dec 2026).

**Tests.**

- Every rule in the strategy has an automated test. No change lands without the tests for what it touches.
- A new test is proven to fail first, on a deliberately planted mistake, so a test that can never fail is caught.
- When Lexicommons parts are removed, their tests are adapted (e.g. to a small test language), never simply deleted.
- Learning logic is tested with simulated learners: weeks of answers played in seconds.
- **Tests run in GitHub Actions** on every push. A deploy runs only when all tests pass; a red test blocks it.

**Data.**

- Every answer is stored as raw evidence with full detail (item, verb, person, tense, form, exercise, help used, time). Memory, tiers and statistics are derived from it, never stored as the truth.
- Learner data is never lost: migrations keep or convert it, and are tested on real-shaped data first.
- **Back up the database** before any change to how learner data is stored, and note in `status.md` where the backup is.
- **Staging holds real learner data too** (Rafael, 10 Dec 2026): Rafael learns on app-test with his own account (Raffitaffi), and it moves to the live app when that goes up. So the test site gets the same care as live: its database is backed up before any change to how learner data is stored, nothing resets or clears it, and trying things out uses test accounts (test1), never his.
- Course content has one source of truth (the packs). The editor, imports and AI drafts all pass the same checks.
- **Content publishing:** every pack passes the automatic checks and a separate AI review with a fixed checklist (grammar, natural phrasing, register, pronunciation notes), recorded with the pack; no human native-speaker check for now, for any language (Rafael, 13 Dec 2026: AI only until someone takes over the app, as Lexicommons did). Revisited before the first children use Kazakh content (phase 5).

**Privacy and security.**

- Measuring stores counts, never content. Children's data only as group totals. No third-party trackers.
- Accounts use WordPress's own user and password handling; every API call checks the session and permissions on the server.
- Untrusted input (imports, Anki files, learner text) never runs as code and is never shown as HTML.
- **Secrets** (FTP password, keys) live only as GitHub secrets, never in code, files, logs or chat.
- **Licences:** `NOTICE` lists Lexicommons and every third-party part with its licence; new third-party parts are added there in the same change.

**App behaviour.**

- Offline first: everything about learning works without a connection.
- Every visible word goes through the translation system, never hard-coded.
- Animations never block a tap. Tiers are never shown by colour alone.
- Lexicommons' content and drawings keep their licence and credit.

## Layout and commands

Planned layout (confirmed and completed in phase 0):

| Folder | Holds |
| --- | --- |
| `app/` | The app on the phone (from Lexicommons `public/`, stripped): engine, screens, service worker |
| `plugin/abh-learn/` | The backend: WordPress plugin (PHP) with the API the app calls |
| `packs/` | Course content as pack files |
| `tests/` | Automated tests: engine (Node), backend (PHP), app in a browser (Playwright) |
| `docs/` | `strategy.md`, `status.md`, `decisions.md`, `feedback.md`, `lexicommons-rules.md`, the backend API, the pack format, the course plan format (`course-format.md`), the test setup |

At the top level: `AGENTS.md` (this rulebook), `CLAUDE.md` (a pointer to it), `README.md` (with credits to Lexicommons), `NOTICE` (licences), `LICENSE` (AGPL-3.0).

**Commands:**

- `scripts/run-tests.sh`: all tests; ends with `passed=… failed=…`, exit 0 = all passed. GitHub Actions (`.github/workflows/tests.yml`) runs it on every push; the run's summary lists failures.
- `node scripts/test-<name>.mjs [inputs]`: one test; exit 0 = pass. Tests that need inputs (e.g. the word list) have them in `scripts/test-inputs.txt`.
- **Running the tests in Claude's workspace** (no package downloads there): link the globally installed tools once, `mkdir -p node_modules && for m in typescript playwright sharp; do ln -sfn $(npm root -g)/$m node_modules/$m; done` (not committed; `node_modules/` is ignored). Then everything passes locally except `test-quiet-browser`, which needs the pinned Chrome for Testing that only GitHub Actions downloads (13 Dec 2026).

- `scripts/wp-local.sh setup`: a WordPress on this computer (SQLite, downloaded into `.wp-local/`) with the `abh-learn` plugin from `plugin/abh-learn/`; ends with `ready`. `scripts/wp-local.sh reset` starts it empty.
- `scripts/wp-local.sh serve [port]`: the app and its server at `http://localhost:8090/app/` until Ctrl-C.
- `scripts/wp-local.sh php tests/php/test-<name>.php`: one of the server's tests; exit 0 = pass. `scripts/run-tests.sh` runs them all after the app's, when the local WordPress is set up (GitHub Actions sets it up first).
- `python3 tests/e2e/two-devices.py` (with `serve` running): phase 0's check on this computer, a learner on two devices; ends with `all passed`.
- `python3 tests/e2e/signin.py` (with `serve` running): the sign-in page in a phone-sized browser; ends with `all passed`, and saves light and dark screenshots to `/tmp/signin-*.png`. `PLANT=1` runs it on a planted mistake (it must fail).
- `python3 tests/e2e/first-run.py` (with `serve` running): a newcomer's first run in a phone-sized browser: only our languages offered, no character drawn, then Home; ends with `all passed`.
- `python3 tests/e2e/learn.py`: the tabs (Practice, Learn, Me) and the Learn tab with Italian's course in a phone-sized browser (the map, zoom and drag, Roma's panel, the path view; serves `public/` and a library itself); ends with `all passed`, screenshots in `/tmp/learn-*.png`. `PLANT=1` must fail.
- `python3 tests/e2e/stops.py`: a unit's story, speed round, speaking task (written) and unit test in a phone-sized browser, and Roma done once its test is passed; ends with `all passed`, screenshots in `/tmp/stops-*.png`. `PLANT=1` must fail. `node scripts/test-stop-rules.mjs`: the unit test's pass mark and a speaking task's parts found in what's said (`PLANT=pass|parts`).
- `python3 tests/e2e/appearance.py`: Settings → Appearance and the theme a new device starts with, in a phone-sized browser (serves `public/` itself); ends with `all passed`. `PLANT=1` must fail.
- `node scripts/build-library.mjs <out> [--live]`: the courses the app offers (`library/ours.json`: languages and packs) as the `/library/` the server holds, checked as a device checks them; the deploy and `wp-local.sh serve` build it themselves. `--live` refuses a pack still waiting for its review (`awaitingReview` in `library/ours.json`).
- `node scripts/build-map.mjs <ne_50m_admin_0_countries.geojson> <map>`: draws a course map's outline (`library/maps/<map>.json`) from Natural Earth by its recipe (`docs/course-format.md`, "The map's outline"); ends with `Wrote …`. `node scripts/test-map.mjs`: the drawing rules, the map checks, and every place of each map on land.
- `node scripts/test-course-plan.mjs`: the course plan checks (`public/js/study/course-plan.js`, `docs/course-format.md`: units as paths of stops, lessons of 8–12 new items, stories and speaking tasks), each refusing the plan that breaks it, on a made-up course (`scripts/fixtures/synthetic-course.mjs`), and the build stopping on a broken plan. `node scripts/test-course-network.mjs`: the Learn map's rules (open, done when the whole path is, next, placement, test-out, learned, a unit's tier by the 80% rule) and 300 simulated learners on random routes, checked at every stop. `node scripts/test-pack-stories.mjs`: stories and speaking tasks in the pack format. `node scripts/test-lesson-sessions.mjs`: a lesson bigger than a session (Italian unit 1): each session the learner's size, bringing the new things the app decides, in order, all wrong bringing none. `node scripts/test-session-size.mjs`: the sizes and the new-items rule, with simulated weeks (`PLANT=most|newcomer|bad|due` must fail). `node scripts/test-course-ids.mjs`: no unit id of a course plan is ever lost (reads git's history; GitHub Actions checks out the full history for it).
- `node scripts/test-course-device.mjs`: a course on a device (the library's course file, kept offline, refused when it isn't its version, fails its checks or lacks its packs). `node scripts/test-course-progress.mjs`: where a learner is in a course (states, stops done or coming, the next stop, a unit's tier). Each has `PLANT=` mistakes that must fail (see the file's top).
- `node scripts/test-design-system.mjs`: Blue Horizon and Altai night in ABH's design system (colours, Literata and Onest, flat shapes, white cards; no band, off since 13 Dec 2026) and every other theme untouched; every lifted edge through `--lift`. `PLANT=lift|face|gold-text|round` must fail.
- `node scripts/test-session-count.mjs`: a session's counter counts questions, never cards, and a missed question takes a later review question's place (`PLANT=cards|grow` must fail). `node scripts/test-word-tiles.mjs`: tiles' first word small unless a name, on the whole Italian course, built sentences with a capital, and the bank's extra words (`PLANT=names|keep` must fail).
- `node scripts/stamp-pictograms.mjs`: after adding or changing one of ARASAAC's pictures or an entry in `public/pictograms/<language>.json`, writes the files' hashes into the list. `node scripts/test-pictograms.mjs`: the lists and their files, the credit (NOTICE, Settings → About), every word of the finished units (`DONE`) looked at, a card-only picture never the question (`PLANT=file|credit|asked|unlooked` must fail). `python3 tests/e2e/pictograms.py`: the pictures in a lesson in a phone-sized browser, light and dark, kept offline, and the credit; screenshots `/tmp/pictograms-*.png`; `PLANT=1` must fail (15 Dec 2026).
- `node scripts/test-keep-pictures.mjs`: the words' pictures kept for offline (at most four at a time, replaced ones dropped, stopped when the page changes). `node scripts/test-art.mjs`: our symbols and path stops against the drawing rules (`scripts/art-rules.mjs`). The old engine's tests read Lexicommons' courses from `parked/foreign-courses` through `scripts/fixtures/courses.mjs` (17 Dec 2026).
- `node scripts/test-tier-art.mjs`: the 8 tier badges (coins and gems): 8 shapes with the colours taken away, each its number (`PLANT=same|nonumber` must fail). `node scripts/test-lesson-summary.mjs`: the end of a lesson's numbers: met, met today, still to come, climbed (`PLANT=newclimb|touched` must fail). `python3 tests/e2e/lesson-end.py`: Ciao!'s first session played to its end in a phone-sized browser, the new end (Bravo!, x of y met, words with badges, a climb, no tallies), every answer choice and tile seen on the way (no edge marks, no capital that only opens a sentence), and the climb card in a session; screenshots `/tmp/lesson-end-*.png`; `PLANT=1` must fail. `python3 tests/e2e/tier-card.py`: the tier card once on Practice when a word first has a tier, never again after Got it, and the ladder of 8; `PLANT=1` must fail.
- `node scripts/test-tiers.mjs`: the 8 tiers (boundaries, an idea held until firm, the lowest trained strength, simulated learners climbing to Diamond), the same in Bogotá, Ulgii and Zurich.
- `node scripts/test-credit.mjs`: the four memories and what counts for each (a right answer that counts is good, help and hints count nothing, a choice of fewer than 4 nothing, old typing rows read as writing, the tier the lowest memory trained; `PLANT=hard|say` must fail). `node scripts/test-ladder.mjs`: the session rules one by one (`public/js/study/ladder.js`: the exercise ladder by tier, help first, whole sentences only at Gold, a new thing's four meetings spread, urgency, a third for earlier units; `PLANT=harder|whole|bunch` must fail). `node scripts/test-rules-plan.mjs`: sessions planned by those rules on the Italian course (`plan.js` planByRules: meetings in order, sentences that read, once a day, the most urgent first, whole sentences at Gold, earlier units at most a third, Practice's room only for climbs); proven on planted mistakes in plan.js itself (14 Dec 2026).
- `node scripts/test-vocab-memory.mjs`: a word's memory in the Vocabulary hub (`public/js/vocab/memory.js`): only the hub's answers count (a clean start), planted by its second right typing on one day, one tier at a time on the fixed scale (1, 2, 4, 7, 14, 30, 60, 120, 240 days), back the day after a miss, at most one tier down a day, only recall proves a tier, what counts nothing (fillers too), a passed test at tier 5, the hub's numbers, a set's tier (`PLANT=session|easier|settier|gap|clean|help|jump|picks|filler|twice|miss|oncea|nextday|plant|sameday|scale|typed` must fail; 17 Dec 2026). The hub's rules and their tests: `docs/vocab-checklist.md`; a separate reviewer checks the code against it before a push.
- `node scripts/test-vocab-learn.mjs`: learning a set in the Vocabulary hub (`public/js/vocab/`: `sets.js` the course as word sets, `questions.js` the exercises, `grade.js` a typed answer, `learn.js` a batch) on all of Italian A1, with simulated learners on every set each word recognised twice, found twice, typed twice at least 4 questions apart, a miss one level back, its card again at the second miss, out of the batch at the third (`PLANT=harder|back|twice|gap|sound|card|leave|rest|four|same|slip|real|first|tiles|known|said|heard|metrow` must fail; 17 Dec 2026).
- `node scripts/test-vocab-reviews.mjs`: the reviews and "Test me on this set" (`public/js/vocab/reviews.js`, `judge.js`): due words on the tier scale, every one typed or said from memory, a miss chosen or built then typed until right, Test me at tier 5, and simulated learners over 60 days (`PLANT=first|order|recall|repair|choose|drop|passed|skip|shown` must fail; 17 Dec 2026).
- `python3 tests/e2e/vocab.py`: the Vocabulary tab in a phone-sized browser (serves `public/` and a library itself): the hub, a batch learned and planted, the next day's review climbing to tier 2, a set's and a word's page, Test me, a double tap, a miss while learning, picture questions with no pictures; screenshots `/tmp/vocab-*.png`; `PLANT=1` must fail (17 Dec 2026).
- `node scripts/test-lesson-forms.mjs`: a new form of a known word (siamo after sono) counts as met once a question has shown it, so a lesson ends even with one new thing a session (`PLANT=noitem` must fail).
- `node scripts/test-sim-learner.mjs`: the simulated learner's model (`scripts/sim/learner.mjs`) behaves as the research describes: forgetting, recall growing more than a choice, spacing, guessing, a miss, transfer (`PLANT=spacing|guess|transfer` must fail). `node scripts/simulate-learner.mjs [days] [seed]`: that learner takes the app's own lesson and Practice sessions day after day and answers from what it remembers; prints what it can really read, hear, write and say beside the tiers, and how many questions went on words it already knew (`TRACE=1` traces each lesson's new items; `PLANNER=rules` takes the sessions planned by the learning rules; `TRACE_MEM=1` the tiers by memory and same-day repeats); a measuring tool, no pass or fail (14 Dec 2026).
- `node scripts/clean-cases.mjs`: after a change to the app's report cleaning (`lx/error-clean.js`, `lx/bug-rules.js`), writes the cases the server's cleaning is checked against.

- **Deploy to staging:** automatic. After a push to main, when every test passed, GitHub Actions (`tests.yml`, job `deploy-staging`) runs `node scripts/deploy-app.mjs app-test` with the secret `APP_TEST_FTP_PASSWORD`: only changed files go up, the service worker last; it ends with `Deployed: …`. The server's rules are `scripts/deploy/app-test.htaccess`; `/api/` goes through `scripts/deploy/app-test-api.php` to the test site's WordPress, where the plugin answers. `node scripts/deploy-app.mjs learn-test` (secret `LEARN_TEST_FTP_PASSWORD`) puts the plugin on the test site.
- **Deploy to live:** not set up yet; it will only ever run after Rafael approved the change on staging.

## Definition of done

A change is done only when all of these hold:

- [ ] It does what the strategy says, and nothing beyond its step.
- [ ] Tests cover it, each proven to fail on a planted mistake; all tests pass in GitHub Actions.
- [ ] Learner data from before still works.
- [ ] Screens: Rafael has seen and approved them on a phone-sized screen.
- [ ] Works offline where learning is involved.
- [ ] Deployed to staging and approved there by Rafael before it goes live.
- [ ] This rulebook and the docs are updated (new rules, commands, lessons learned); `status.md` updated, and `decisions.md` if a technical decision was made.
- [ ] A short plain-words report has been given to Rafael.

## Lessons learned

Each entry: date, what happened, the rule it led to. Newest first.

| Date | What happened | Rule |
| --- | --- | --- |
| 17 Dec 2026 | test-sync failed overnight with nothing changed: one check read the account's list by the real clock, while the rest of the test runs on made-up dates, and the day the made-up week ended had come. | A test on made-up dates reads everything at those dates; nothing in it may ask the real clock. |
| 14 Dec 2026 | A form was never ticked off as met (a check Lexicommons asked for but never wrote); harmless while a session brought all of a lesson's new things, it held a lesson up for good once our session-size rule allowed one; the lesson tests only played learners who got several new things. | When a rule caps or slows something, test it at its smallest setting too (one new thing a session), and run the simulated learner over weeks. |
| 10 Dec 2026 | Italian unit 1 was pushed after only the course tests ran; four other tests (pack covers, sentences of one word, sentences shared with Lexicommons' packs, a build test using the old Italian list) failed in GitHub Actions and the deploy stopped. | Before a push, run `scripts/run-tests.sh` in full, not only the tests that seem related; a new pack touches many checks. |
| 4 Dec 2026 | Stripping Lexicommons, Claude deleted whole features and went beyond the approved list (the grammar book, admin tools, new wording) without asking; Rafael wanted them hidden and kept, and lost track of what had changed. | Park, don't delete; touch only items approved one by one; before each step say in a few lines what will change, after it what did. |
| 3 Dec 2026 | The first version of the app (Oct–Nov 2026) grew by adding features in batches from feedback, without tests or a written strategy; the code became hard to change and was abandoned. | Strategy before code; a test for every rule; small finished steps; foundations before features. |

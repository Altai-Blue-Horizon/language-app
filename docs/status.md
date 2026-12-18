# Status

Updated: 18 Dec 2026

## Where we are

Phase 0 (Foundation), step 3 done (6 Dec 2026): every item of the approved list is parked (`parked/README.md`: what, where, when it comes back) or stays in place on purpose (Whisper, inactive; the other languages, until step 5). Explore keeps the grammar and Add your own pack. Step 4 (our own server) starts; Rafael asked Claude on 6 Dec to go on alone as far as possible and stop where he is needed.

## The plan (14 Dec 2026)

The detailed plan is the Claude Doc "Blue Horizon app – the plan (14 Dec 2026)" (https://claude.ai/artifact/RnV8QWYzVYDuiRG8X9cRqA): phase 1's remaining steps (1 small fixes, 2 learning rules to decide, 3 screen inventory, 4 one mockup round then build, 5 finish the list, 6 close phase 1 with the first live deploy and Raffitaffi moved), then phase 2 Italian, 3 Motivation, 4 Kazakh, 5 Groups and children, 6 Depth.

## 15 Dec 2026, afternoon: the new concept, and the plan for the first launch

Rafael and Claude redesigned the app (strategy, "The concept" and "The first launch"; concept and audit: Claude Doc "Blue Horizon – hubs and map", https://claude.ai/artifact/M31XFHWezoHZ1Msi16M3Vh; mockups approved: canvas "Blue Horizon app – Vocabulary hub and map", https://claude.ai/artifact/4DjDcpH26uPuFaPooJnoBM). The four-step learning-rules work above stops here: steps 1–2 stay on staging until the hub replaces them; branch `rules-step3` is kept as reference (proven tiers, measurements). The superseded strategy sections are in `docs/strategy-before-15-dec-2026.md`.

**Plan for the first launch (to be approved by Rafael), each step small, tested, on staging:**

1. **Foundations on our own content** (approach approved by Rafael, 15 Dec 2026: the hub is built as a new, small part beside the old app, which keeps running on staging; the old learning block is parked as a whole at the switch, step 7, item by item from a list Rafael approves). The foundations the hub keeps (accounts, server, sync, the evidence store, the scheduler, loading packs, voice, typing, translations, theme, error reports) keep their tests; those that read Dutch course files move onto Italian. Done 15 Dec: `test-library-recordings` (library packs' recordings across versions) now runs on a slice of `it-a1`. The other 21 tests that read Dutch files test the old learning block (lessons, Practice, placement, decks, the sample learner, the word index); whether any of their modules is a foundation is settled by what the hub imports, at the switch.
2. **Word memory** (done 15 Dec: `public/js/vocab/memory.js`, `scripts/test-vocab-memory.mjs`). One memory per word from the evidence, the ten proven tiers on the fixed scale (17 Dec), what counts (good or again, help proves nothing, choices of 4, typing slips). The simulated learners are in step 5's test.
3. **Word sets.** Italian A1's lessons become sets in the course's order; ARASAAC pictures for the words that have one (NOTICE, credits); the automatic content checks.
   - 15 Dec 2026, evening: an OpenMoji review page was made (https://claude.ai/artifact/FANrjfPgPDbvPWPHmHXQMU, 259 words, 53 doubtful), then Rafael chose ARASAAC only (strategy, Pictures). Lexicommons' own drawings (`public/pictures/`) match about 315 Italian A1 words but are not used for now.
   - 15 Dec 2026, night: ARASAAC's pictures were searched for all of Italian A1 and checked by Claude (Rafael: "audit this step yourself"), and the A1 list completed against two public A1 lists: "Italian A1: the complete list" (https://claude.ai/artifact/TTK82d7PpuJ5xZT8R5zvPx): 1,131 words and 316 phrases in 22 units and 151 sets, 1,248 with a picture; its `list.json` holds every entry with its picture. Two units are new (*paesi*, *salute*), 53 sets are new.
   - **First two units built** (Rafael: yes): *Ciao!* and *Che lavoro fai?* with four new lessons (*Buona giornata!*, *Avanti!*, *Altri mestieri*, *Cerco lavoro*: 41 new things, 81 sentences; reviewed, `docs/reviews/it-a1.md`) and ARASAAC pictures for 103 of their 142 words and phrases (`public/pictograms/`, `study/pictograms.js`). The course has 104 lessons now. The other 18 units keep Lexicommons' drawings until their turn.
   - **The whole of A1 built** (17 Dec 2026, Rafael: "please finish A1 carefully"): 49 more lessons in the other 20 units, two of them new (*Paesi e nazionalità* in Lugano, *La salute* in Pescara, each with a story and a speaking task). The course has 22 units, 153 lessons and 2,585 sentences; every new sentence was read by a separate reviewer (`docs/reviews/it-a1.md`). All 1,443 words and phrases have been looked at for a picture: 1,229 have one, 609 of those may also be the question.
   - Open: about 25 of the new A1 words are also taught in the A2 draft (branch `content/italian-a1-b1`) and leave it when A2 is worked on.
   - **Clean-up** (17 Dec 2026, approved by Rafael): the old parts not needed any more are parked (`parked/README.md`, items 22 and 27–30). His study progress on app-test was cleared the same day at his request (Undo until 24 Dec).
   - **The older lessons read again** (17 Dec): 91 of 1,572 sentences have better wrong answers (`docs/reviews/it-a1.md`).
4. **Learning a set** (done 17 Dec, the logic without screens: `public/js/vocab/sets.js`, `questions.js`, `grade.js`, `learn.js`, `scripts/test-vocab-learn.mjs`). Batches, the ladder (recognise → find it → recall), planted words, "I know this". Simulated learners on all 153 sets: about 3.5 questions a word, 91% right. Its screens come with step 6.
5. **Reviews and Test me** (done 17 Dec, the logic without screens: `public/js/vocab/reviews.js`, `judge.js`, `scripts/test-vocab-reviews.mjs`). Rafael decided the same day: a review asks at the stage of the next tier the word can reach; at most one tier down a day; a word comes back on the tier scale (1, 2, 4 days, a week …), the day after a miss. Simulated learners, 60 days: 74% right in reviews, words at tier 5+ 95% right when due. The 80–90% sweet spot is to be measured on Rafael's real answers once the screens are up. Due words most urgent first, questions at the word's tier, misses repaired in the session.
6. **The hub's screens** (built 17 Dec, night, at Rafael's word: "build it all"; on staging for his test). A fourth tab, Vocabulary, beside the old ones: the hub, a set's page, a word's page, learning a batch, a review, Test me and their ends, from the approved mockups (`public/js/vocab/hub-page.js`, `session-page.js`, `hub-data.js`, `badge.js`; `tests/e2e/vocab.py`). The same night Rafael decided: planting as on Memrise (each word recognised twice, found twice, typed twice, then bronze), every review typed or said (A), a set's tier is its weakest word's (`docs/decisions.md`). Not yet: Settings for batch and review size, and speaking (both stay at the strategy's defaults: 5, 20, speaking off). Measured: the simulated learner types a bronze word right the next day only 41% of the time (reviews 62% overall, the 80–90% sweet spot to be measured on Rafael's real answers).
7. **The switch** (18 Dec 2026, Rafael: "Switch now"). Three tabs, Map, Vocabulary and Statistics, from the approved mockups (`vocab/map-page.js`, `stats-page.js`); the profile is Settings' first page, with the hub's sizes (`vocab/settings.js`). The app opens on the hub. The old Practice, Learn and Me tabs, the old tiers, the streak's page, the old Study settings and the first run's Find your level are no longer loaded (`parked/README.md` 31); moving their 60 files and the ~80 tests that read them into `parked/` is the next step. A clear now starts the streak and lessons done again too (Rafael's account still showed a streak). Not yet: speaking in the hub.
7. **The app around it.** Three tabs (Map, Vocabulary, Statistics), the profile with the settings, the map showing word sets; the old tabs and Me removed.
8. **Rafael's test on his phone (staging),** fixes, then the first live deploy (phase 1 closes), his account starting clean.

## 15 Dec 2026: building the learning rules (four steps)

- Step 1 (four memories, credit by what an exercise tests): on staging (1b04fb0).
- Step 2 (the new planner beside the old, `ladder.js`, `planByRules`): on staging, not used by the app (5d56787). Simulated learner, 84
  days: old planner met 116 words, can write 102; rules planner met 140, can write 134.
- Step 3 (lessons by the rules): built on branch `rules-step3`, not on main. Our Italian lessons pass; Lexicommons' Dutch lesson tests
  (test-study) fail on lesson features the rules don't have yet: pictures for drawn words, Choose the games, word-for-word English,
  and Dutch-only ones (lessons of one idea, a unit's full lesson, topic packs, jumping ahead). Waiting for Rafael: which of these the
  rules take on, and which Dutch-only features are parked.
- Open (Rafael): a session ends when the rules have nothing more to ask (each memory once a day), so it can be shorter than its size
  (a first lesson session: 12 questions of 15). Fill up to the size, or end early?
- Step 4 (Practice by the rules): not started.

## 14 Dec 2026, evening: plan step 2, the learning rules — designed

An audit of how the app teaches today is the Claude Doc "How the app teaches today" (https://claude.ai/artifact/UiCDfEiYmjxY79D9go9RRY): almost all selection and scheduling is still Lexicommons' code (three planners: lesson loop, Practice's weighted random draw, the quick session); the tiers steer nothing; tiles and Translate count as recall; in a 40-day simulation 40% of graded rows repeated a memory already answered that day and 1 in 10 due memories waited more than a week. Rafael decided, one question at a time (all in `docs/strategy.md`, Practice and timing): four memories (reading, listening, speaking, writing); each memory counts only the exercises that really test it, no "hard" credit for help; the exercise ladder by the memory's tier (whole sentences from Platinum when every word is at least Gold); what fills a session (mistakes, due lowest recall first, new things, then room left) with lessons also reviewing due memories from earlier units, up to a third; four meetings for a new word, one new item per four questions; "known" by tiers. Not built yet. Next: a simulated learner whose answers depend on a memory (the audit's problem 8), so every rule can be tested before it's built; then build in steps on staging: the credit, the planner alone with a report, lessons, Practice. Open: patterns' pooled "hard" grade (decide with grammar). Done the same evening: the simulated learner (`scripts/sim/learner.mjs`, `scripts/simulate-learner.mjs`; today's baseline in the audit doc), and the bug it found fixed (a lesson stuck on a new form, `docs/decisions.md`). Tonight (Rafael's decision): two separate chats draft Italian (A1 audit, A2, B1) and Kazakh (A1–B1) content on branches content/italian-a1-b1 and content/kazakh-a1-b1, outside the app.

## 14 Dec 2026, afternoon: Rafael's test, and the plan to finish phase 1

Rafael tested on staging and gave feedback (`docs/feedback.md`, 14 Dec). Agreed order ("fix all of phase 1"): (1) fixes — done 14 Dec:
session length (questions only, exactly the size), io sono after "Piacere mio,", tile capitals, banks of 3–6 extra words (`docs/decisions.md`);
(2) a mockup round for what was built overnight without mockups, with his feedback in it: the end of a lesson (tiers, not tallies), the
Practice tab with the tier look and the tier card, the word card (word type, gender, plural, form details; also when a word in an exercise
is tapped; needs those fields in the pack), the map as a network with forks starting in Milano; then build what he approves;
(3) finish phase 1: Practice paths, first 5 minutes, measuring, example sentence on the introduction card, speech test on his phones.
Flame colours and the bigger calendar stay in phase 3, Motivation (Rafael; phases reordered 14 Dec: 3 Motivation, 4 Kazakh). The story "In piazza" is rewritten later (Rafael), with the content gaps
(pictures, grammar cards, missing lemmas on some verb forms). Step 2 started 14 Dec: mockups on the canvas (rows "14 Dec · the end of a lesson": A summary, B on the path, C big moment, children; "14 Dec · tiers that look like treasure": badge looks A plain, B coins and gems (Claude's pick), C Altai peaks, the tier card, children's card, a word climbing in a session); badges: Rafael chose B (14 Dec); end of a lesson: A with a touch of C (14 Dec). Built 14 Dec: the badges (B) everywhere tierBadge is drawn, and the end of a lesson. Plan step 1 (small fixes) done 14 Dec: answer choices, the tier card and ladder, the climb card. Next: plan step 2, the learning rules (cramming limit, typing earlier). Open: a "(7)" on the end-of-lesson list Rafael couldn't place; looked for with
the end-of-lesson redesign.

## Phase 1 milestones (Rafael, 13 Dec 2026)

Each ends with a test by Rafael on his phone on staging; each screen has its mockup first (in the ABH design system, children's mode beside it). Before milestone 1: the audit's open points (doc "Blue Horizon – deep audit", https://claude.ai/artifact/GZBtXsoCaQDWebgoxoEMEc).

1. [x] Course format: units with paths and stop types, lessons of 12–20 items, the order check; Roma written as a full unit (3 lessons, story, speaking task); the review mark renamed `awaitingReview` (13 Dec 2026, `docs/decisions.md`). Pulled forward: lessons taught 7 new things per session.
2. [ ] Before it (Rafael, 13 Dec 2026): the app in his design system, colours, fonts and shapes (`docs/decisions.md`). Then: step 1 [x] the course on the phone (13 Dec 2026: served by the library, kept offline, where a learner is); step 2 [x] session sizes (13 Dec 2026: Standard 15, Medium 25, Big 40; the app decides the new items); step 5 [x] the introduction card for new items (13 Dec 2026, night: built directly at Rafael's word; the example sentence on it still to come); where a learner stands in a lesson (options to come); step 3 [x] the map on screen (13 Dec 2026, night: Learn tab with the map, Roma's panel, the path view, "x of y met"; tabs Practice, Learn, Me):  unit panel, zoom like a map app, path view; lessons with fixed-length sessions. First test: Roma's lessons.
3. [x] Story stop and speed round (13 Dec 2026, night: study/stop-page.js).
4. [x] Speaking stop and the unit test (13 Dec 2026, night): speaking with the phone's recognition where it works, written otherwise; the speech test on real phones still to come. Unit test 15 at 85%.
5. [ ] The Practice tab: the tabs and the treasure shelf and next-unit card are built (13 Dec 2026, night); the Practice path (short paths of 5 stops with a focus) still to build.
6. [ ] Test-out built (the unit test from any unit, locked ones too, 13 Dec 2026); measuring and the first 5 minutes still to build. (Testers: later, before the release; Rafael, 14 Dec 2026.)

Meanwhile Rafael learns Italian unit 1 on app-test with his account; his answers carry over into the full Roma unit. Unit 1 had its AI review on 13 Dec 2026 (`docs/reviews/it-a1.md`): distractors that were correct Italian replaced, notes and pronunciation added; deployed to app-test.

## Night of 13–14 Dec 2026 (built at Rafael's word, screens without mockups first, for his review on staging)

On staging: the tabs Practice, Learn and Me; the Learn map with Roma's panel and the path view; "x of y met" in each lesson; session sizes;
introduction cards for new things; the story, speed round, speaking task and unit test (and test-out); the treasure shelf and next-unit card
on Practice. Still to build for phase 1: the Practice path (short paths of 5 stops with a focus), anonymous measuring, the first 5 minutes,
an example sentence on the introduction card; the speech test on Rafael's phones. Testers come later, before the release (Rafael, 14 Dec 2026).
One deploy's check failed once because the server still served the old sw.js for a moment; a re-run went through (if it happens often,
the check should wait and retry).

## Phase 0 steps

1. [x] Create the repository with strategy, rulebook, licence and credits.
2. [x] Bring in Lexicommons: copy the code, record its version, set up GitHub Actions to run the tests.
3. [x] Strip it down: park the approved list (decisions.md, 4 Dec 2026) in `parked/`, one item at a time; bring back the grammar book.
4. [ ] Backend: extend the `abh-learn` plugin with the jobs the app needs (login, sync files, progress clears, error reports).
5. [ ] Connect and deploy: the app talks to the plugin and runs on staging at its own test address.
6. [ ] Check: Rafael logs in with a test account, does a lesson, and sees the progress on a second device.

## Italian A1 (14 Dec 2026)

Research doc: "Italian A1 – what it contains and how many units and lessons we need" (https://claude.ai/artifact/HCDuHAj7gAEt5q2rxUFz6e).
Rafael chose the high version and it is built: 20 units on the map (Roma to Lecce), 100 lessons of 8–12 new items, 1,012 new items,
about 1,600 sentences, 20 stories, 20 speaking tasks, one fictional cast, nothing about Rafael (`docs/decisions.md`; three review
rounds in `docs/reviews/it-a1.md`). Also done: lessons of 8–12 in the strategy and the check; io sono right for a verb form; the unit
test takes any word with the same English; no fill question on a phrase's word.
Open: questions per item until firm (the estimate's 5/7/10 are guesses; measure with simulated learners); grammar concept cards
(lessons have concept null; sentences carry concepts); pictures for the new words; the letter names (elle, esse…) aren't items yet;
themes free, nature and school have no stop drawing. A1 is built as the first half of A2 (doc, "Looking ahead to A2").

## Next

Step 4, built so far (6 Dec 2026, Claude alone at Rafael's request): the server plan (`docs/backend-api.md`), a local WordPress
(`scripts/wp-local.sh`), and the `abh-learn` plugin's sign-in and out, account, synced files, clears, error and bug reports, with 41
tests and the two-device check passing. Waiting for Rafael: the three questions at the end of `docs/backend-api.md` (where the app
lives, the sign-in screen, the look and the packs relay).

7 Dec 2026: Rafael decided the app's own address (question 1) and the sign-in screen (question 2, option B). The sign-in page is built
(`public/login/`), with `test-signin`, the sign-in page in `test-site-pages`, and the browser check `tests/e2e/signin.py`; the
two-device check now signs in through it. Question 3 decided the same evening (option A): your own pack edits, Undo and deletes now travel in the account's copy
(`study/pack-changes.js`; the relay parked with the AI), checked by a new `test-sync` case and the two-device check. Your look (themes,
the one in use, and their pictures) travels the same way (`lx/look-account.js`; Lexicommons' look relay parked with the AI), checked by
`test-look-account`, the server's `test-sync` and the two-device check. Step 4 is built.

Later the same evening Rafael found that the free look editor had stayed in by mistake: parked (`parked/look-editor`), and the NGO's
two themes (Blue Horizon, the new default, and Altai night) come first in Appearance (`tests/e2e/appearance.py`). Next: step 5
(staging, deploy, our catalogue).

10 Dec 2026, step 5.1 done: `app-test.altai-blue-horizon.org` exists (cPanel, DNS at the registrar), with its two upload accounts and
GitHub secrets (`docs/decisions.md`, 9 Dec); `staging-access-check` passes (a file uploaded is served over http; the plugin account
lists the old beta plugin: `abh-learn.php`, `admin.php`, `content.php`, …). Done 10 Dec: https for app-test (http now redirects to it); before: cPanel's AutoSSL hadn't issued a
certificate yet). Next: 5.2, the upload pipeline (tests green → app to app-test; the plugin waits for Rafael's decision on the old
beta plugin and its data).

10 Dec 2026, step 5.2: all tests pass (106; the two Lexicommons ones fixed). After every green run on main, GitHub uploads the app to
app-test (`deploy-staging`; first full upload 9 minutes) and the plugin to the test site (`deploy-learn-test`). app-test's `/api/` reaches
the test site's WordPress. **Backup** before our plugin replaced the old beta plugin: WP Toolkit, `home/wordpress-backups/
new.altai-blue-horizon.org__2026-12-10T23_14_12+0800.tar.gz` (50 MB, files and database). The old beta's tables stay untouched.
Step 5.3 (same day): the course list. app-test offers Italian (full course and starter) and Kazakh's starter only
(`library/ours.json`); checked on this computer in a phone-sized browser (Settings → Language → Add a language shows exactly those two).
The phone test of sign-in and sync with a test account (5.4) was put off by Rafael.
Step 5.5, the app becomes Blue Horizon (Rafael, 10 Dec 2026: no visible trace of Lexicommons; the plain look, A, for loading, sign-in
and Home; the NGO logo where the drop was; the credit line the licences need stays). 5.5.1 the name: every word the app shows says
Blue Horizon or "the app"; `scripts/test-app-name.mjs` fails on any other place naming Lexicommons, its list of places left only
shrinks (content credits, the drop until 5.5.2, the front and demo pages until Rafael decides). 5.5.2a pictures: the NGO's mark (from the website's logo, lettering left out) is the app icon, the tab icon, the badge, and the picture on the loading screen and at sign-in (`scripts/test-app-pictures.mjs`). 5.5.2b: the drop (Tinta) is off every screen (its place empty), no splash plays, the first frame and the iOS launch images are the mark on white, the share card draws the mark (parked item 24, in place). Found on the way and fixed: a newcomer's first run also offered Dutch (the app's default language before a pick); `tests/e2e/first-run.py`. 5.5.3 look: Onest for every word; the sign-in page in Blue Horizon by day and Altai night after dark (it followed Lexicommons' own light and dark); progress (a session's steps, the path strip, the streak, Home's bars) in the theme's way-forward color (it followed the drop's ink, so the drop going had left it violet); the installed app white (`scripts/test-app-look.mjs`). Lesson pictures keep their own palette. 5.5.4 credit: Settings → About has "Based on Lexicommons" with its two licences, linked to it (the one place the app names it), and Source code now links to our own repository (it pointed to Lexicommons'). The front page (Lexicommons' home page) is parked (item 25): the address opens the app (Rafael). Privacy and Terms are our own drafts (Rafael chose drafts): plain, from what the app really keeps, marked "not yet approved by the board"; open points marked [to check] (contact address, the host's logs, how long accounts and bug reports are kept, parental consent, liability, law). They reach the live app only after the board approves them. /privacy and /terms are served at those addresses (they gave 404 on app-test). Lexicommons' extra pages /try/, /design/ and /edge-test/ are parked (item 26, Rafael); the admin sound test stays. With that, nothing the app serves names Lexicommons but the credit (Settings → About, the terms) and the content credits (`scripts/test-app-name.mjs`). Next: Rafael's look at app-test on his phone, then the phone test of sign-in and sync (5.4, put off), which ends phase 0.
**Phase 0 done (10 Dec 2026):** Rafael signed in to test1 (a Learner on the test site) on his phone and his computer, did an Italian lesson on
each, and each device showed both. Found on the way and fixed: test1 had WordPress's default role (Subscriber), and a second device started
in Dutch (`docs/feedback.md`). Next: the phase 1 plan, as small steps agreed with Rafael, starting with the strategy's open questions. 10 Dec 2026: the Learn path became a network on a map of the country, with optional dead ends and an optional Knowledge mode (strategy, The Learn map; `docs/decisions.md`); the map is part of phase 1, the Knowledge mode of phase 2. Same day: Repeat renamed Practice; three tabs, Practice (home), Learn (the map), Me (words, statistics, My grammar), to be tried and changed quickly (strategy, The app's tabs). The phase 1 gap list is a Claude Doc: https://claude.ai/artifact/86HshB1i3Fx5VXGUTcqHHx. Phase 1 step 1 (10 Dec 2026): the course plan format and its checks (`docs/course-format.md`, `scripts/test-course-plan.mjs`, `scripts/test-course-ids.mjs`), the Italian map's places (`library/places/italy.json`); no plan written yet, the app doesn't read plans yet (step 2). Step 2 (10 Dec 2026): the network rules (`public/js/study/course-network.js`, `scripts/test-course-network.mjs`): open, done, next, placement, test-out, learned, with simulated learners; not read by the app yet (step 6). Italian unit 1 "Ciao!" (Roma; greetings, who are you, how are you; tu first) written and approved in outline by Rafael: `packs/it-a1.json`, 3 lessons, 22 sentences, on `library/courses/it.json`; Italian now offers only it-a1 (Rafael chose A); needs a native-speaker check before live. Rafael can start learning on Raffitaffi. Step 3 (10 Dec 2026), tiers decided with Rafael (boundaries about ×3 apart, metals and gems as numbered badges, one card at the first Practice) and their logic built: `scheduler.js` TIER_DAYS, tierOf, tierOfMemory (an idea held at Gold until firm, Lexicommons' rule carried over), `progress.js` unitState.tier (the lowest trained strength), `scripts/test-tiers.mjs`; nothing shows tiers yet (the screens' 4 levels stay until step 5's mockups). The learner's day (Rafael chose A, 10 Dec 2026: each answer keeps its own day, turning at 4 am local) was built on the branch `learners-day` (also fixes FSRS counting days by UTC dates; the sample learner is the same in Bogotá, UTC and Ulgii) and merged to main on 11 Dec 2026 after the test site's database backup, WP Toolkit `home/wordpress-backups/new.altai-blue-horizon.org__2026-12-12T06_22_17+0800.tar.gz` (50 MB; server time). Night of 10–11 Dec: mockups for Rafael's review on a new design canvas, "Blue Horizon app – Practice, Learn, Me" (https://claude.ai/artifact/6Ab6JmP13ToeuRyButJaws): Practice with items due and for a newcomer, the Learn map, Me with words by tier, the tiers card at the first Practice, the tier ladder; drawn in today's app look (his design system "Altai Blue Horizon" exists and can restyle them once he says so). Blocked overnight: the Natural Earth outline can't be downloaded from this workspace (network allowlist), so the map's real outline waits for a file Rafael attaches or an allowed host. 13 Dec 2026: the outline is in. Natural Earth's countries came through Rafael's browser; `scripts/build-map.mjs` drew `library/maps/italy.json` (Italy with Ticino and its neighbours, 17 KB) from the recipe `library/maps/italy.recipe.json`; the build now refuses a course whose map is missing or has a place off the land (`scripts/test-map.mjs`). Not on screen yet (step 6, after mockups). Same day, Rafael: Practice gets ideas A (words climbing tiers) and B (a treasure shelf of tier counts), in the mockups first; the Learn tab gets a switch between the map and a plain path view; the Large session (9) is for learners who already know some, to go faster. Drawn on the canvas the same day (Practice with A+B, the end of a session, the map with the real outline, the path view), waiting for Rafael's look.
Rafael's real account: Raffitaffi on app-test, from 10 Dec 2026 (`docs/decisions.md`); to move to the live app when it goes up. He starts learning on it with our own Italian course, not Lexicommons' sets: the first Italian A1 units are written alongside phase 1 (the strategy's one exception, Rafael, 10 Dec 2026), and he starts once the first unit is on staging.
Open: Rafael deletes the branch `plant-quiet-browser` and the empty repository `APP_TEST_FTP_PASSWORD` (Claude can't delete on GitHub).

## Open

- The installed app's launch pictures, icon, splash colors and `<meta name="theme-color">` are still Lexicommons' black Graphite: they
  change with the app's own identity (icon, mascot), later.
- `scripts/build-theme-tiles.mjs` signs up through Lexicommons' old sign-in, so it can't run now: the two NGO tiles were made the same
  way by hand (Home's top in each theme, 240 × 258). Reviewed with the other browser checks in step 5.
- Lexicommons' ready-made themes (20 general, the motifs and 70 flags) are all still offered after the NGO's two; which stay is decided
  with our own themes.
- Pictures of a look no theme uses any more stay in the account's copy (nothing deletes them yet); they count toward its 400 MB.
- The sign-in page's foot has Privacy and Terms only: "Report a bug" comes back when a signed-out report has a page (it was Lexicommons'
  server's). Privacy and Terms are still Lexicommons' own pages (step 5, with the catalogue and the front page).
- The front page (`public/index.html`, Lexicommons') still says "Start learning" to `/login?new=1`, which now opens the sign-in page:
  the front page is reviewed in step 5.
- The server's tests empty the plugin's tables and remove every learner of the local WordPress (never the website's).
- Found 6 Dec 2026 and fixed: Settings still had a row "AI" (to the parked AI tab) left from item 12.
- `package.json` still lists the old server's packages (hono, wrangler, MCP, OAuth); removing them needs a fresh `package-lock.json` from the npm registry: step 4.

- Test baseline (GitHub Actions, 6 Dec 2026): 97 of 99 tests pass. The two failures are Lexicommons' own and belong to step 5:
  - `test-library-recordings` needs the Dutch library's recordings list, which lives on Lexicommons' servers: it is rewritten for our library (step 5).
  - `test-quiet-browser` needs Playwright and Chrome for Testing: set up with the browser checks (step 5).
- Browser checks (`scripts/*-check.mjs`) that open Read, Translate or the AI (e.g. `reader-check`, `home-cards-check`, `knowledge-check`, `app-check`, `first-draw-check`, `local-copy-check`, `ai-check`, `translate-check`) or the community (`community-check`, `explore-*-check`, `grammar-suggest-check`, `requests-check`, `sharing-check`) are reviewed in step 5 with the others.
- `test-sample-learner`: two checks ("an idea answered 50 times or more, 85% right or better, is Strong or Solid") pass in UTC (GitHub) and fail in Bogotá's time zone (found 6 Dec 2026): how strong an idea looks depends on where the day boundaries fall. It is learning logic (Lexicommons' scheduler), so it is not changed in phase 0: phase 1 rebuilds the tiers and memories and must make them time-zone-proof, with this test run in several time zones (Bogotá, Ulgii, UTC).
- `NOTICE`: the third-party parts (packages in `package.json`, `public/vendor/`, fonts) are listed once step 3 has decided what stays.

- The old beta at `new.altai-blue-horizon.org/app/` (from the private website repository) will be replaced by this app; its test accounts go.
- Practical: Claude's workspace can't install packages, so tests run in GitHub Actions.

# Technical decisions

Newest first. Each entry: date, decision, reason.

## 18 Dec 2026 – The switch: Map, Vocabulary, Statistics (Rafael)

Rafael chose to switch at once rather than keep the old tabs until Map and Statistics existed. The shell (shell/main.js) has three tabs and
opens on the hub (HOME); an old address opens the hub. The profile is Settings' first page, titled Profile, with the hub's sizes at the top
(the mockup's "Profile and settings"), rather than a second page repeating Settings' rows. The Map's circles open learning in the hub (the
map has no sessions of its own), a set fully planted its page; its "next" is the first set with no word planted. Statistics works everything
out from the evidence and the memories each time it's drawn. The old tabs' files stop being loaded and leave the offline shell in this
change; they move into parked/ with their tests in the next (about 80 old-engine tests read them, and each is moved or adapted with care).

## 17 Dec 2026, night – Planting as on Memrise, reviews only from memory, a set's tier, the hub's screens (Rafael)

Rafael asked for planting "a bit more like Memrise": several exercises per word in the session, typed twice, then bronze, silver a day
later. An audit (Memrise's help: 6 tests for an item, 3–4 for easy ones; Pyc & Rawson 2009, Vaughn & Rawson: more right recalls in the
first session help, with diminishing returns past about 3–5) gave the rule now in the strategy: card, recognise ×2, find it ×2, typed ×2
at least 4 questions apart, a miss one level back keeping its right answers, the card again at a second miss, out of the batch at the
third. memory.js plants a word at its second right typed answer in one learning session (PLANT_TYPINGS; rows carry the session's id), so
a session left halfway plants nothing it shouldn't (first planned by day; the second audit found a session left and reopened the same
day planted one typing early). Rafael chose A: every review is typed or said; choices and tiles only teach (memory.js gradeOf counts recall only, so the
stages by tier and `goingFor`/`stageOf` are gone). A set's tier is its weakest word's (memory.js setTier).

The screens follow the approved mockups as a fourth tab, Vocabulary (vocab/hub-page.js, session-page.js, hub-data.js, badge.js;
css/lx/vocab.css), beside the old tabs until launch step 7. A session is a cover of its own (not a route): a back closes it, and its
answers are already recorded. Batch and review sizes are the strategy's defaults (5 and 20) until Settings has them.

## 17 Dec 2026 – A word comes back on the tier scale (Rafael)

Until now FSRS decided when a word came back, and the tiers only recorded the gaps. The two disagreed: a word's first review came after
about 3 days, and a tier-4 word could come back before a week and prove nothing. Now one fixed scale does both: due when the next tier can
be proven (memory.js TIER_GAPS: 1, 2, 4, 7, 14, 30, 60, 120, 240 days), the next day after a miss. FSRS stays only to order the due words.

## 15 Dec 2026 – Launch step 2: a word's memory in the Vocabulary hub

`public/js/vocab/memory.js`, a new module beside the old learning block (which it doesn't touch). A word's memory is worked out from
the evidence: the hub records every answer with `source: "vocab"` (an existing row field), and only those rows count, which gives the
clean start Rafael chose without deleting anything. FSRS (scheduler.js nextMemory, dueAtOf) decides when the word comes back; the tier
is kept apart from it, proven by the learner's days since the word's last counted answer (TIER_GAPS 1, 2, 4, 7, 14, 30, 60, 120, 240).
A passed test ("I know this", "Test me on this set") is a recall row with its own activity, so no new row field or test value is needed
and rows sync between devices as before. The sweet-spot check with simulated learners comes with the sessions (steps 4 and 5): a
memory alone has nothing to simulate.

## 15 Dec 2026 – The app is redesigned around hubs and the map

Measured first (scripts/simulate-learner.mjs, learner types and the sweet spot): with four memories per word, every lesson brought one new word, strong and average learners alike, because a word's four due dates filled the sessions; counting due by words and letting a sentence review its words (branch rules-step3) helped only a little. Rafael chose to restart from what the app should do: one memory per word, independent hubs (Vocabulary first), a map that lines up the hubs' circles, tiers proven by remembering across real gaps (ten tiers). The strategy was rewritten (sections that no longer hold moved to docs/strategy-before-15-dec-2026.md). Steps 1–2 of the learning rules stay on staging until the hub replaces them.

## 15 Dec 2026 – Learning rules, step 2: the new planner, built beside the old

public/js/study/ladder.js holds the strategy's session rules as plain functions (exercise ladder by a memory's tier, help first, whole
sentences from Platinum when every word is Gold, a new thing's four meetings spread over the session, most urgent first, earlier units at
most a third). plan.js rulesPlan/planByRules builds a lesson's or Practice's session from them in planSession's shape; nothing in the app
calls it yet (steps 3 and 4 switch lessons, then Practice). Listening exercises answered right now credit hearing for each word of the
sentence, as reading exercises already did for reading, so a word's hearing can climb. One new thing for every four questions
(session-size.js) moves with the lessons in step 3: the old lesson loop can't fill a session around fewer new words (Dutch l005 came out at
9 questions), and the rules planner fills with reviews. test-new-ideas now plays a lesson over as many sessions as it takes, as the app does.

## 14 Dec 2026 – Learning rules, step 1: four memories and credit by what an exercise tests

Built as the strategy says (Practice and timing, Answer rules). No learner data changes: every answer is stored with its exercise, so the
memories are worked out again from the evidence. scheduler.js SKILLS = read, hear, write, say; progress.js gradeOf is the one rule (a right
answer that counts is good, a wrong one again; HELP = word, arrange, arrange-english, place count nothing; a hint counts nothing; a choice
records options and one of fewer than 4 counts nothing; rows without options, from before, count). A row recorded before with say for a
typing activity reads as write (normalize, by its activity). modelStamp carries the skills and the credit rule, and the word index's schema
went to 6, so everything kept is worked out again on first use. unitState isNew and firstAt follow the first question asked (help
included), so a lesson whose first questions are help still ends. Settings: write added (off where say was off before). The old planners
(Lexicommons' quick session, Practice draw, gap sessions, decks) no longer serve a strength with a help game, which can't lift it and kept
them asking the same sentence; decks ask the most urgent strength the card can play. The sample learner's own copy of the rule follows it
(the 3-week preset introduces 98 words to stay about 150 known). Fill and What did you hear? offer up to 4 choices.

## 14 Dec 2026 – A new form counts as met once a question has shown it

Found by the simulated learner (scripts/simulate-learner.mjs): from day 45 the lesson "Siamo colleghi" never ended. A lesson's new form of
a known word (siamo, siete after sono: lesson.js formOnly things) is brought until ctx.formMet says it's met, but no ctx ever had formMet
(Lexicommons asked for it and never wrote it). In Lexicommons a session brought all of a lesson's new things, so the form only came back
each session; since our session-size rule (13 Dec) a session may bring one, and the never-met form took that one slot every time. Now
plan.js formMet: met once a row of its word, from a question (not an introduction card), names a sentence holding one of its forms.
Tested by scripts/test-lesson-forms.mjs (a so-so learner given one new thing a session finishes the lesson), proven to fail on the old code.

## 14 Dec 2026 – The spacing model stays as it is (no cramming limit, no 12-hour rule)

Measured: FSRS (Lexicommons' scheduler, short-term mode) adds no strength for right answers on the same learner day; 1 to 40 right answers in
a morning leave a word at Silver, next due in 2 days. Claude's earlier finding (20 answers reach Platinum) was a test that crossed the 4 am
day line, so its later answers were a second day. A rule that a second day counts only after 12 hours was weighed and dropped with Rafael:
it would block a rare 4 am trick but turn honest evening-then-morning study (10 pm and 9 am, children in Ulgii) into no progress. Revisited
with phase 1's measuring: do words that climbed after a short overnight gap fall back more often?

## 14 Dec 2026 – Phase 1 step 1, small fixes: answer choices, the tier card, the climb card

(1) Answer choices showed the pack's sentence marks and capitals (Buonasera,; Hi / Bye): study/word-tiles.js choiceText is the one rule for
every word or phrase offered as a choice (Fill, Which word is it?, What does it mean?, Listening's meaning, the picture choices) and the
English tiles: no edge marks (a phrase's ? stays), small letters unless the course writes the word with a capital inside a sentence (names,
the polite Lei and Suo, Nonna Rosa) or English I; whole sentences (Which is right?) stay sentences. The pack's choices are left as written
(cleaned in phase 2's content round). (2) The tier card (know/tier-card.js), once per account: seen is a row in the evidence
("intro:tiers"), so it syncs; the ladder opens from it; a tap on any badge opening the ladder comes with the Practice and Me redesign; the
children's version waits for children's mode (phase 5). (3) The climb card: session.js record notes the highest climb of a right answer
(lesson-summary.js climbsAmong, the end of a lesson's rule too) and finishStep draws it in the answer, above Continue: first tried at the top
of the screen (covered the question) and hung above the answer bar (covered the last choice), so it lives in the answer itself.

## 14 Dec 2026 – Phases reordered: Motivation before Kazakh

Rafael: fix and build the app first, then Kazakh. New order: 0 Foundation, 1 Core, 2 Italian, 3 Motivation, 4 Kazakh, 5 Groups and
children, 6 Depth (strategy, Phases). Kazakh still comes before groups and children, whose classes in Ulgii need its content. The plan's
detail is the Claude Doc "Blue Horizon app – the plan (14 Dec 2026)".

## 14 Dec 2026 – Tier badges as coins and gems; the end of a lesson in tiers

Rafael chose badge look B and end-of-lesson A with a touch of C (canvas, rows of 14 Dec). The badge was one shape per tier coloured with the
theme's way-forward colour (blue in Blue Horizon), so every tier looked blue: lx/tier-art.js now holds each tier's drawing as data (coins
for the metals, cut stones for the gems, the tier's own colours, its number), lx/tier-badge.js draws it, and learn.css no longer colours it.
The end of a normal lesson is its own screen (session.js lessonEnd): Bravo! with drawn sparkles, the stats as the counter counts them, how
far the lesson is (study/lesson-summary.js: met, met today, still to come, a bar per new thing), the things met first today with their
badge, the things that climbed a tier (from and to, the new badge shining once through motion.decorate), and Go on (the lesson's next
part, or the next lesson once all is met), Practice, Back to the map. A unit's full lesson and Practice keep their old end until their own
redesign (Practice tab mockups). plan.js hands the lesson's own things (formOnly left out) as lesson.own.

## 14 Dec 2026 – Fixes from Rafael's test: session length, subject after a lead-in, tile capitals, bigger banks

Rafael approved fixing these first (feedback 14 Dec 2026) and left the open question to Claude's recommendation. (1) A session asks exactly
its size's questions: the counter counted every screen (introduction and idea cards), lessons ran up to 3 questions over, and a missed
question's "once more" was added without changing the total, so Big showed 48 and went on. Now cards never count (study/session-count.js,
isQuestion moved there from lesson.js, which re-exports it), lesson.js stops at the size, and a retry takes the place of the last later plain
review question (never a new item's showing or another retry). (2) The subject rule found a clause's start only past words that each end in
a comma, so *Piacere mio, io sono Marco.* was refused; it now skips a lead-in of up to three words ending in a comma (study/subjects.js).
(3) Tiles: the first word small unless a name (a word with a lemma, opening one of the sentence's phrases, or written small somewhere in the
course; names never are), in Put it in order, Listen and order and the word-for-word English; what's built is shown with its capital
(study/word-tiles.js). (4) Banks hold extraTiles(n) = ceil(n/2)+1 extra words, 3 to 6 (was 1 or 2), in translate, Put it in order and
Listen and order; placement counts banks and guessing odds by the same rule (it had its own copy of the old one, and its Portuguese
simulation drifted past a limit until its guess model used the rule too). Tests: test-session-count, test-word-tiles, a new case in
test-subjects, exact sizes and bank sizes in test-lesson-sessions, each proven to fail on a planted mistake.
Found on the way, for content: some sentence-initial verb forms (Ho, Hai, Vado, Faccio, Vengo, Vieni, Abbiamo, Facciamo) have no lemma in
packs/it-a1.json, so they count as no word's evidence; fixed with the next content round.

## 14 Dec 2026 – Italian A1 in full: 20 units, about 1,000 items, written by agents and reviewed in rounds

Rafael chose the high version of the A1 estimate (20 units, about 1,000 items) and asked for it built, audited several times and on
staging by his lunch break. How it was made: a planning agent wrote the word plan (20 units × 5 lessons of 8–12 new items, 1,012 items,
De Mauro's basic vocabulary first, CILS and Goethe A1 topics; no word taught twice, function words early); five writer agents wrote four
units each in the pack format, each unit passing the app's own pack and course checks before the next (a checker that stands in for the
earlier units with stubs from the plan); independent reviewer agents (briefed as Italian teachers, fixed checklist) reviewed every unit
in rounds, the writers fixed every must-fix, and the next round checked the fixes and looked again (docs/reviews/it-a1.md). One fictional
cast (Emma from Dublin travelling through Italy, Giulia, Marco, Sara, Luca, Nonna Rosa…), nothing about Rafael, child-safe (no alcohol,
romance or violence). The authoring tools stayed outside the repository: packs/it-a1.json is the one source of the content.
Found on the way and fixed in the app: the unit test now takes any of the unit's words with the same English (come stai? and come sta?)
and a verb form with its subject said (io sono); gaps are written on taught words with choices the app keeps (it drops a choice no
sentence writes with a lemma). Unit 1 (Roma) keeps its id and the sentences it kept their ids, so Rafael's answers carry over.

## 14 Dec 2026 – Lessons of 8–12 new items; A1 words from De Mauro's basic vocabulary

Rafael approved two results of the A1 research (doc "Italian A1 – what it contains and how many units and lessons we need", https://claude.ai/artifact/HCDuHAj7gAEt5q2rxUFz6e). (1) A lesson teaches 8–12 new items, no longer 12–20 (strategy, Lessons and sessions). Reason: memory studies find set size matters little once spacing is equal (Nakata and Webb 2016; Kornell 2009), so a lesson is sized to be finished in one or two days; at today's rules a newcomer's Standard session brings 3 new items, so a 20-item lesson took about 7 sessions and Rafael lost track of where he stood in Ciao. The course check (course-plan.js, test-course-plan.mjs, course-format.md) and Roma's three lessons (23, 19, 15 items) change together with the new Italian content, so no test is left failing in between. (2) A1 words come from De Mauro's Nuovo vocabolario di base, fundamental band first, high-availability words for concrete topics, topics from CILS A1 and the Goethe A1 inventory. Reason: Italian certifications give no A1 word count; the fundamental band covers 86% of running text. Still open: 16 or about 20 units; questions per item until firm (to be measured with simulated learners); the unit list.

## 14 Dec 2026 – Testers before the release, not at the end of phase 1

Rafael: other people test before the release, not now; he tries the app himself while building goes on. Phase 1 is done when what it lists
is built and he uses it daily (strategy, phase table), no longer "5 testers for 2 weeks".

## 13 Dec 2026 – Milestones 3 and 4: a unit's other stops

study/stop-page.js draws the story, the speed round, the speaking task and the unit test at #study/stop/<kind>/<unit>; their rules are
study/stop-rules.js (pure). The story is done once its questions are answered (the score shown, never a gate). The speed round asks the
unit's items that aren't new, what each means among four, for 60 seconds; its runs are evidence rows with their score (the best is the
highest), and its answers aren't recorded as reviews (strategy: mistakes don't lower tiers). The speaking task uses speech.js listen with
the browser's recognizer when the phone is online and has one, and the written version otherwise; a part is found when one of its
accepted ways is in the text whole and in order (typed.js typedMatches, accents and case aside). The unit test asks 15 of the unit's
words and phrases, each typed from its meaning, records each answer as type-word evidence, and passed (13 of 15) records the test stop,
which makes the unit done. On the panel a stop opens once the ones before it are done (the unit test always). typedMatches moved from
deck-steps.js into typed.js (one rule for typed text); deck-steps.js re-exports it.

## 13 Dec 2026 – New things introduced on a card

lesson.js puts an "intro" step right before the step that first shows each new thing (a picture question or a sentence that brings it):
the thing, its meaning, its sound and drawing, "Got it". It records a "met" row (activity "intro"), so a thing stays new until it's
answered, and it's no question (isQuestion: a session still asks its size's questions; meet and intro are shown, not asked). A new form
of a word met before comes with its word, without a card. Lexicommons' rule "no teaching screen, a question first" is replaced; its tests
now check that every new thing is introduced before any step asks it. The example sentence the strategy mentions isn't on the card yet.

## 13 Dec 2026 – The Learn tab and the new tabs

The tabs are Practice, Learn and Me, kept on the shell's existing pages and addresses (#today, #study, #know): Practice is Home's page,
Learn is Study's, which draws the map for a language with a course (study/learn-page.js) and Lexicommons' path page otherwise, Me is
Knowledge's, with a row to Explore. Study's own page (games, packs, topics) is "More ways to study" (#study/more) at Learn's foot. Nothing
parked. A stop other than a lesson is done by a row in the evidence (unit "stop:<key>"), not a store of its own, so it syncs and the rule
"evidence is the truth" holds; the unit test passed is the test-out (the same test). Stop names that aren't a pack's (speaking, speed
round, unit test) come from the screen, through the translation system. The service worker's shell lists the new modules (it didn't list
milestone 2's course modules until now) and its version moved to shell-758. Tested by tests/e2e/learn.py.

## 13 Dec 2026 – Phase 1 built in one night (Rafael's four answers)

Rafael wants phase 1 built by 14 Dec. His answers: screens are built directly in the design system, without mockups first, and he reviews
them on staging in the morning (this night only, for phase 1's remaining screens); the tabs switch now to Practice, Learn and Me (Learn holds
the map; Home, Knowledge and Explore stay reachable, from Me, nothing parked); the speaking stop uses the phone's recognition when it works
and the written version otherwise ("can't speak now", offline), the speech test on his phones still to come; the unit test is 15 recall
questions sampled from the whole unit, passed at 85% (13 of 15), retried any time, the same rule as test-out. Phase 1's "done when" (two
weeks of use by Rafael and 5 testers) still holds: built by 14 Dec, done after the two weeks.

## 13 Dec 2026 – The landscape band off, for now; new items introduced by a card

Rafael saw the band (four 3 px strips under the title) as a colour bug on Altai night and asked to remove it for now. Removed with its
mechanism (the `--band` tokens, the header's rule, the room under the title), since nothing else used it; it can come back from commit
823a0c5 if a bolder band is chosen. He also chose that every new item gets an introduction card before it's asked (strategy, Items first),
replacing Lexicommons' guess-first; built after the map (step 3), with a mockup first. The purple on today's path page (the unit's "Unit 1"
and its stop icons, Lexicommons' violet) isn't fixed on its own: step 3 replaces that page with the map and the path view in the design
system.

## 13 Dec 2026 – Session size is a length; the app decides the new items

Rafael: 25, 35 or 45 questions was too long (they were estimated, not measured: about three meetings per new item plus as many review
questions), and a fixed number of new items per session holds progress back. Session size is now the length, Standard 15, Medium 25 or
Big 40 questions, for Learn and Practice alike; the number of new items in a Learn session is decided from the learner's recent answers and
what's due, at most one per three questions, none on a bad day, the middle for a newcomer. Which items stay the lesson's order. Realistic
with what the app has: every answer is stored and each item has its FSRS memory (due counts, predicted recall); lesson.js has one place that
caps a session's new items (SESSION_NEW, 7 today), which becomes this calculation. Tuned in milestone 6 from measured sessions.
Built the same evening: `study/session-size.js` (pure), `plan.js` hands a lesson session its length and new items (`lessonSession`),
Practice's goal is the size (its minutes setting replaced; 10 minutes carried over as Medium). Two findings while testing: a choice picked
right grades "hard", and most of a beginner's answers are choices, so "right" is anything but "again" (counting "hard" as half stopped every
simulated beginner); and what's due may slow but never stop a learner who answers well (down to one new item), or one who only takes lessons
would never move on. Minutes come from one estimate, 14 seconds a question (4, 6, 9 minutes), until answer times are measured. A unit's full
lesson and a lesson of one idea keep their own length. Lexicommons' tests that took one session for a whole lesson now play a lesson's
sessions to its end, or set the big size where a test is about all of lesson 1 at once.

## 13 Dec 2026 – Milestone 2, step 1: the course on the phone

The build serves each course as one file (plan, places, outline; `study/course-bundle.js`), named by its content like a pack, and the
catalog names it; a device keeps it in `localStorage` (`study/course.js`, about 19 KB for Italian) after its packs arrive, checked against
them, and checks it again before use. One file rather than three: a device never holds a plan whose map doesn't match it. Where a learner
is comes from `study/course-progress.js`, pure, on top of `course-network.js`. Until story, speaking, speed round and unit test exist,
those stops are "coming": they're shown, never offered as next, and a unit can't be finished yet (Roma isn't done before milestone 4).
A unit's tier counts its lessons' words and phrases (the items a learner meets as new things); its sentences don't count.

## 13 Dec 2026 – The app in ABH's design system, before milestone 2

Rafael chose to bring his design system "Altai Blue Horizon" to the whole app before the map (option B), and with its shapes too (option B
again), after seeing the real screens tried both ways on the canvas. Built through the theme engine, so every screen changes at once and no
other theme does: Blue Horizon and Altai night take the design system's colours (`theme-presets.js` OURS, eagle gold never text on the light
ground), type "abh" (Literata headings, Onest text), shape "flat", face (white cards by day), edge (glacier lines), band (the landscape strips)
and title (high-sky). Three new tokens carry the shapes: `--lift` (1 draws the lifted edge under buttons, cards and answers, 0 makes them flat:
all 70 lifted edges and 24 presses in the CSS are `calc(Npx * var(--lift, 1))`), `--face` (the fill of cards and answers) and `--band` with
`--band-height` and `--band-room` (drawn at the header's foot, `shell.css`). Literata is one SemiBold file of our own (the one WordPress's
Twenty Twenty-Five ships, OFL, in NOTICE), declared for every weight so none is faked, and kept offline by the service worker. The public pages,
the sign-in page's bar and the installed app's colours follow the new grounds. Reason: one look across the app, and the map built once in it;
a token per shape keeps the other 150 themes exactly as they were (`test-design-system`). The two theme pictures in Appearance were made by a
one-off copy of `build-theme-tiles.mjs`'s crop on this computer's Chrome (its pinned Chrome for Testing isn't here), from a newcomer's Home.

## 13 Dec 2026 – Milestone 1: the course format v2, and lessons taught in sessions now

Course plans are format abh-course version 2: a unit has a can-do goal and a path of stops ({ lesson }, { story }, { speaking }, { speed: true }, { test: true }), and is done when its whole path is (Rafael's A). Stories and speaking tasks live in the packs (pack-format.js `stories`, `tasks`), so all content has one source. The checks (course-plan.js) hold lessons to 12–20 new items, each practisable in its own session (form-aware: sei after sono counts by its form), stories to known words (at most 5% glossed new ones) and to a third of their words from earlier units outside the start, and the path to one unit test at its end. The course tests run on a generated course (`scripts/fixtures/synthetic-course.mjs`), not on Lexicommons' path, whose lessons are smaller than ours. A course unit's tier is the tier 80% of its items reached (course-network.js courseUnitTier); an item's own tier stays its weakest trained skill. The review mark is `awaitingReview` (ours.json). Pulled forward from milestone 2 with Rafael's approval: a lesson session brings at most 7 new things (lesson.js SESSION_NEW, the most the current 15-question lesson carries, as measured), in the order the sentences first use them, and a lesson counts as done only when all its new things are met (plan.js lessonDone), so Roma's bigger lessons can be learned now; the 5/7/9 setting and longer sessions stay in milestone 2. Lexicommons' lesson-word limit went from 12 (cut silently) to 20 (refused beyond). Reason: the strategy's structure, held by automatic checks, without degrading today's learning.

## 13 Dec 2026 – After the deep audit: milestones, AI-only review, design system, children in view

Rafael's answers to the audit (doc "Blue Horizon – deep audit"): one unit test instead of three, plus "Test myself"; units wear the same tiers as words (80% rule), replacing unit levels, Legendary and the glow; phase 1 cut into six milestones, each tested on staging; content reviewed by a separate AI with a checklist only, for every language, until someone takes over the app (as Lexicommons did; revisited before children use Kazakh content); mockups in the ABH design system from milestone 2; children's mode beside every mockup and an early pilot. Reason: fewer systems for learners and code, feedback early, and the mission users in view. Risk accepted by Rafael: an AI reviewing AI-written language shares its blind spots.

## 13 Dec 2026 – Full unit paths in phase 1; checked can-dos; a real test-out

Rafael: phase 1 carries the whole unit path (lessons, story, speaking, speed round, can-do check), so his test shows the app as meant; unit 1 becomes a full Roma unit; the test-out is a real, research-based test (recall, sampled, adaptive, about 85%, verified over time in Practice) and earns the can-do like the check does; the Practice path's focus is chosen by the learner or the system; the map zooms like a map app. Reason: a can-do must rest on evidence the app checks itself. Feasible because Lexicommons already brings an on-device recognizer (Whisper) and a story reader; Kazakh recognition is tested before it is relied on.

## 13 Dec 2026 – Units with their own path; sessions of fixed length; the Practice path keeps its focus

Interview with Rafael after an audit of the day's decisions. A unit is a place on the map with its own path (3–4 lessons with story, speaking and speed round in between), opened from the map in a panel and shown inline in the path view; its stops go in order and the whole path opens the next places (A), with "Can't speak now" for every speaking stop. A session is a number of questions; when a lesson runs low on new items, earlier items of the lesson fill it. The Practice path stays (from his working document), with a focus and varied stops of known material; the treasure shelf is one row above it. Reason: optional extras get skipped, so a can-do would rest on vocabulary alone; bigger units also keep the map readable on a phone; a fixed session length keeps the routine predictable, as Duolingo's lessons do. Not built yet: the course format and network rules still know units as lessons only, and need a change agreed step by step.

## 13 Dec 2026 – Four kinds of practice; lessons split into sessions

Rafael chose to make Nation's four strands (input, output, study, fluency) the backbone of the strategy: every unit has a can-do goal and ends with a story or dialogue of known words, an output task and a speed round; progress is shown as can-dos. A lesson becomes a topic chunk of about 12–20 new items; the session size (5, 7, 9) is how many of them one session takes. Reason: apps mostly train study alone, so learners feel progress they can't use; the research on spacing, explicit grammar, lexical coverage, retrieval direction and chunks supports each part (strategy, Four kinds of practice). The units' endings are built in phase 2 with the A1 course; units written now already get a can-do goal so they need no rework.

## 13 Dec 2026 – The map's outline is drawn once and checked in

The Learn map's outline comes from Natural Earth's countries at 1:50m (public domain; downloaded through Rafael's browser on 13 Dec 2026, since this workspace can't reach GitHub's raw files). `scripts/build-map.mjs` turns it, by a recipe per map (`library/maps/<map>.recipe.json`: the course's own countries, the grey neighbours, the frame, the detail kept), into `library/maps/<map>.json`: SVG outlines in a frame, about 17 KB for Italy. That file is checked in; the 3 MB source is not (it is downloaded again only to change a map). One projection (`public/js/study/map-outline.js` project) places both the outline and the dots, so they always agree. The build refuses a course whose map is missing or has a place off the land (a coastal town may sit up to 8 units off the simplified coast: Venezia's centre falls in the lagoon at this scale). Reason: works offline, no map service or new library in the app, a new map is one recipe, and a wrong coordinate is caught before any learner sees it.

## 10 Dec 2026 – Tiers look like metals and gems

The 8 tiers are Bronze, Silver, Gold, Platinum, Sapphire, Emerald, Ruby, Diamond, drawn as numbered badges (one more corner per tier, sparkles from tier 5). Reason (Rafael): collecting rarer materials motivates more than a plain colour scale, the order is known to everyone (Duolingo's leagues use metals and gems), the materials bring their own colours so tiers don't depend on the corporate design being redone, and number plus shape keep tiers readable without colour. Rejected: one blue ramp, growth and mountain metaphors, MMO rarity words (their order must be learned; "Legendary" is planned for unit levels), Kazakh jewellery materials (order unclear to outsiders; could return as a per-course family). The drawing style with a separate object per tier was shown and set aside for the numbered badges.

## 10 Dec 2026 – Tier boundaries about ×3 apart

The 8 tiers are FSRS stability ranges: under 1 day, 1–3 days, 3–7 days, 1–3 weeks, 3–8 weeks, 2–6 months, 6–12 months, over a year. Reason (Rafael asked for steps backed by science): stability is FSRS's measure (days until recall drops to 90%); memory grows multiplicatively with each successful review, so tiers about ×3 apart mean roughly one review per tier; the top at a year fits Bahrick's long-term retention studies (school Spanish declined for 3–6 years, then held for decades; word pairs revisited 30 days apart lasted 8 years); 3 weeks sits at Anki's "mature" line, a convention rather than a finding. The cut points are a design choice on these anchors, to be checked with anonymous measuring. Rejected: steps by feel (1–2 weeks, 2–4 weeks…), doubling (tier 8 after two months).

## 10 Dec 2026 – Italian is our own course only

Italian offers only our course (`packs/it-a1.json`, unit 1 "Ciao!" on the course plan `library/courses/it.json`); Lexicommons' Italian packs (starter-it, path-it) stay in `packs/` but are not offered. Rafael chose this over our unit followed by Lexicommons' lessons: he learns on his own account from our content only. it-a1 is listed as needing a native-speaker check, so it reaches staging but not live. Learners' answers on the old packs are kept (evidence is never deleted), just not shown. Seen on the way: with three lessons Italian is no longer a "full course" in the app's eyes, so a newcomer isn't asked "Do you know some already?" (there is nothing to place them on yet).

## 10 Dec 2026 – A course plan per language, apart from the packs

The Learn map's data is one plan file per language (`library/courses/<lang>.json`) listing each unit's fixed id, title, place, needs, optional flag and its lessons in the packs; places are a separate list per map (`library/places/<map>.json`, names and coordinates). The checks (`public/js/study/course-plan.js`) run in the build, so a broken plan never reaches a server; unit ids are checked against git's whole history. Reason (Rafael chose this over putting the network inside the packs): a course spans several packs, reshaping it means editing one short file, links between packs are easy to check, and the content packs stay untouched. Rejected: needs and places inside each pack's units.

## 10 Dec 2026 – Three tabs: Practice, Learn, Me

Repeat is renamed Practice. The app has three tabs: Practice (home, always opened first; when nothing is due its top card leads to Learn), Learn (the map only) and Me (words, statistics, "My grammar"); Explore returns once it has real content, and "Add your own pack" moves to Settings → Courses. Reason: a clear split between keeping and adding, one big button where the app opens, the map kept for momentum (Rafael did not want reference material on it), and no thin tab in phase 1. Rafael asked to try it and change it quickly if needed: the tab list lives in one place in the code.

## 10 Dec 2026 – The Learn path is a network on a map

Rafael's decisions, after a brainstorm and an audit: the Learn path is a network of units (each lists the units it builds on), not one line; optional units (extra words and verbs, places, knowledge) are dead ends; it is shown as a metro-style map over the country's outline from day 1, also to make the first 5 minutes better; optional knowledge (flags, capitals, rivers) uses the same learning core in a separate Knowledge mode, can be mixed into Repeat by a switch, keeps the streak alive at the lowest level only, and comes in phase 2. Technical choices: the map is drawn from the course data (place, "needs", optional) so units are moved, added or removed by editing data, never positions; progress belongs to fixed IDs, so rearranging loses nothing; automatic checks guard the network (no circles, all reachable, nothing required depends on an optional unit, sentences only use words from the units a unit needs); the outline comes from Natural Earth (public domain), turned into a picture by our own script at build time, so no new third-party part runs in the app and it works offline. Reason: freedom of choice (the main users find one forced path too narrow) without losing the order grammar needs; low cost of reshaping a course; Duolingo's single path was the counter-example. Cost noted: writing units for a network is harder (sentences may only use words from the units they need), and the placement test must mark sets of units.

## 10 Dec 2026 – First Italian units written alongside phase 1

The content of the first Italian A1 units (words and sentences, unit by unit) is written while phase 1 is built; phase 2's tools and new exercises still wait for phase 1. Reason: phase 1 is only done after two weeks of daily use, which tells more with our own course than with Lexicommons' sets, and Rafael can start learning on his own account sooner. Conditions: every item keeps a fixed ID from the start, so his answers stay attached to it; if phase 1 changes the pack format, the packs are converted by a tested script, never rewritten by hand; each unit is approved by Rafael before it goes to staging. Written into the strategy's phase rule as its one exception.

## 10 Dec 2026 – Rafael's real account lives on staging, then moves to live

Rafael wants to learn Italian (and later Kazakh) while he builds and tests the app, without losing progress or repeating lessons. His real
account is his existing Learner account on the test site, Raffitaffi (rafael.huber@…; its old beta progress is in the old plugin's tables
and doesn't show in the new app). He uses it on app-test, so he sees every change first; test1 is for trying things out. When the live app
(app.altai-blue-horizon.org) goes up, his account and everything it keeps (the account's copy of progress, settings and own packs) move to
the live site's WordPress, tested on a copy first. Until then, the test site's learner data is treated as live data (AGENTS.md, Data).
What can't be promised: lessons that are rewritten later (phase 2's own Italian course) may count his answers to old lessons under the old
items; nothing he answered is lost, as every answer is kept as raw evidence.

## 10 Dec 2026 – A new device follows the account's language

The language you're learning is a setting of each device (Lexicommons' design, `study/learning.js`), with Dutch as the default until you
pick. On Rafael's second device, signed in to an account learning Italian, the app started in Dutch (which our course list doesn't offer)
and listed it among his languages. Now a device that hasn't a language of its own takes the one the account learned last, as soon as the
account's progress is there (`study/progress.js followAccount`, on loading and after a sync); once a device has one, picked or taken so,
nothing changes it. Each device still keeps its own choice after that. Test: `scripts/test-follow-account.mjs`.

## 10 Dec 2026 – Our course list: Italian and Kazakh's starter (Rafael)

The app's `/library/` (the catalog that decides which languages the picker offers, and the packs, grammar and notes it names) is built
from this repository on every deploy (`scripts/build-library.mjs`, adapted from Lexicommons' local seed), with only the courses
`library/ours.json` lists: Italian (`starter-it`, `path-it`) and Kazakh (`starter-kk`). The other languages' packs stay in `packs/`,
unpublished (parked item 22). `starter-kk` is listed under `needsNativeCheck`: the build for the live app refuses it until the check is
done. Reason: Lexicommons' library lived on its own server; built from the repository, the course list is reviewed like code and every
pack passes a device's checks before it goes up.

## 10 Dec 2026 – How the app reaches staging

After every push to main whose tests all pass, GitHub Actions uploads `public/` to app-test (`scripts/deploy-app.mjs`, a second job in
`tests.yml` that needs the tests job; red tests mean no deploy). Only files that changed since the last deploy go up, compared by hash with
the list the last deploy left on the server (`.deploy-manifest.json`, not served); the service worker and the pages that load it go last,
so a phone that updates finds every new file already there; files the app no longer has are removed; the list goes up at the very end, so
a deploy that stops halfway is completed by the next. curl over FTPS, IPv4, no third-party action. The server's rules
(`scripts/deploy/app-test.htaccess`) give pages the headers Lexicommons' server gave them (content security policy, no frames, no
indexing on staging) and make the browser check each file for a newer copy (file names don't change with content). Reason: a full
upload of 2,000 files on every push is slow and leaves a half-old app while it runs; one connection and a fixed order keep it short and
safe.

## 9 Dec 2026 – Staging lives at app-test.altai-blue-horizon.org (Rafael)

The app's test version gets its own address beside the live one's: `app-test.altai-blue-horizon.org` (rejected: `app.new.altai-blue-horizon.org`,
the website's pattern, longer to type on a phone). It talks to the test site's WordPress (`new.altai-blue-horizon.org`), as the live
app will to the live site's. The website's deploy leaves `/app/` and `abh-learn` to this repository since its go-live (7 Dec 2026).

Set up on 10 Dec 2026 (Rafael in cPanel, Claude in the browser): two FTP accounts, each reaching one folder only, so neither can touch
the website: `deploy-app-test@altai-blue-horizon.org` (secret `APP_TEST_FTP_PASSWORD`; folder
`/home/altaiblue/altai-blue-horizon.org/deploy-app-test`, which is app-test's document root, served by nothing else) and
`deploy-learn-test@altai-blue-horizon.org` (secret `LEARN_TEST_FTP_PASSWORD`; folder
`/home/altaiblue/new.altai-blue-horizon.org/wp-content/plugins/abh-learn`, where the old beta plugin still is). The domain's public DNS
is at the registrar (iTools client area → Domains → altai-blue-horizon.org → DNS Management, nameservers `dns21–24.isafespace.com`), not
cPanel's Zone Editor: each new address needs its A record there (app-test → 43.231.112.67, added 10 Dec). Passwords in 1Password and
as GitHub secrets only. `.github/workflows/staging-access-check.yml` proves both accounts (FTPS with curl, IPv4: the host doesn't
answer over IPv6) and that the address serves the app's folder.

## 7 Dec 2026 – Learners choose from ready-made themes; the free look editor is parked (Rafael, option A "for now")

Lexicommons' Settings → Appearance lets anyone change any colour (tokens), write their own CSS and put pictures in their look. It stayed
in on 4 Dec under "appearance and themes" without Claude saying it held a free editor; the strategy wants one design system with a few
ready-made themes (NGO, Kazakh, Mongolian, School). Rafael found the gap on 7 Dec. Decided: learners pick a ready-made theme (and keep
light/dark and text size); the editor is parked (`parked/look-editor`), and may come back for admins to design our own themes (the
admin's design page keeps its panel). The look's sync (decided earlier the same day) stays: the theme chosen follows the learner; its
pictures have nothing to carry until the editor is back.

With it (Rafael chose mockup B the same evening, and said to use the NGO's palette): two themes of the NGO's own, from the website's
audited palette, come first in Appearance: "Blue Horizon" (light: white, night blue text, Altai blue buttons, deep gold) and "Altai
night" (dark: night blue, eagle gold buttons, sky blue). Blue Horizon is the theme a new learner starts with, from the first paint
(`theme-boot.js` keeps a copy of its tokens, held to the real ones by `test-themes`). Two changes from the mockup, both from the app's
own theme checks: the name "Altai Blue Horizon" became "Blue Horizon" (a theme's name fits its tile: 16 characters), and its page is
white, not Steppe sand (on sand its focus ring read 2.99:1, short of 3:1). The installed app's launch pictures, its icon and the
splash stay Lexicommons' (black Graphite) until the app's own identity.

## 7 Dec 2026 – Your packs and your look reach your devices through the account (Rafael, option A)

Question 3 of `docs/backend-api.md`. Your own pack edits, Undo and deleting a pack are made on the device and travel in the account's
copy (sync kind `packs`), as progress does; Lexicommons' pack relay (`pack-inbox.js`), built for the AI, is parked with it and comes
back in phase 6. The look travels the same way (sync kind `look`: your themes and the one in use, newer wins key by key), checked on each
device by the app's own rules before it's used, and the server stores it without reading it; its pictures go too (Rafael: yes), as files
of their own named by their SHA-256, which the server checks against their bytes and serves back as files that can't run. A look that
breaks another device's page is undone there and stays there: it doesn't reach your other devices. Lexicommons' look relay
(`look-sync.js`) is parked with the AI. Reason: the checks stay in one place, the app's JavaScript; rebuilding them in PHP (option B) would
mean two copies to keep the same forever. Rejected: C, packs only (the look would stay on one device).

## 7 Dec 2026 – The sign-in screen: nickname or email, password, Show, and who to ask (Rafael)

Rafael chose option B of three mockups (plain; B with a Show button and a forgotten-password line; C adding a welcome line and an invite
note), on Claude's recommendation: children typing a password on a phone make mistakes, Show lets them see them, and the line tells
them who to ask. Built as a static page of the app (`public/login/index.html`, `public/js/signin.js`), not drawn by the server as
Lexicommons' was, so the plugin stays an API only; its words are a catalog of their own (`i18n/en/signin.js`), put in by the same code
as the home page's (`page-words.js`). Two lines of the mockup wait for what they name: "get a new one by email" comes with password
reset (phase 1), and "Report a bug" in the page's foot comes back when a signed-out report has a page (Lexicommons' was its server's).
Lexicommons' passkey pages' scripts (`public/js/login.js`, `login-recover.js`) were loaded by nothing after that; Rafael approved
parking them (with `refusal-words.js` and their tests) with the old server. Question 2 of `docs/backend-api.md`, closed.

## 7 Dec 2026 – The app gets its own address (Rafael)

The app lives at its own address on the ABH hosting (`app.altai-blue-horizon.org`; staging at a test address set in step 5), not under
the website at `/app/`. Reason: Lexicommons' app uses addresses from the start of its site (`/js/…`, `/api/…`, `/login`, `/library/…`)
and has its own front page; with its own address none of that changes and nothing collides with WordPress, while under `/app/` every
address in the app would have to be rewritten. How it reaches the plugin: the address's own folder holds the app's files, and `/api/`
there hands the request to the website's WordPress, where `abh-learn` answers it (built and checked in step 5). Question 1 of
`docs/backend-api.md`, closed.

## 6 Dec 2026 – The server answers Lexicommons' own calls (Claude, for Rafael's review)

Taken by Claude alone, as Rafael asked on 6 Dec ("go as far as you can alone"); he reviews it afterwards. The `abh-learn` plugin
answers the app's existing `/api/` calls with Lexicommons' own answers (`docs/backend-api.md`), so the app and its tests don't change;
accounts are WordPress users with WordPress's passwords and login cookie; the progress files are kept whole in the plugin's own
tables. Reasons: no app change means nothing a learner sees changes; WordPress's account handling is what the rulebook asks for;
keeping the files whole keeps the raw answers as the truth. The plugin starts fresh in this repository (`plugin/abh-learn/`): the
old beta's plugin (parked in the website repository) had its own sync and content editor for the old app, which this app doesn't use.
Two questions stay Rafael's: where the app lives, and the sign-in screen (`docs/backend-api.md`, end).

## 6 Dec 2026 – Explore keeps the grammar and Add your own pack; the community is parked (Rafael)

Item 16: everything in Explore that needs Lexicommons' community server is parked (`parked/community`). Explore stays as a tab with two rows, the grammar and Add your own pack (Rafael chose this plain version over one with a "more packs soon" note). The grammar's pages now read the grammar that ships with the app, with no suggestions. Reason: the grammar book and Add your own pack work without a server, and keeping them in Explore changes no other screen; our library's packs come to Explore in step 5.

## 5 Dec 2026 – The reader, Translate and the AI parked together; the theming list is version 4

Items 14, 17 and 12 were parked in one step (Rafael approved doing them together), because their code is woven through the same files: one wiring patch for the three (`parked/wiring-ai-reader-translator.patch`). The 57 parts only they built left the theming list (`lx/parts.js`), so `THEMING_SURFACE_VERSION` went from 3 to 4, as that file's rule asks; nobody has a look of their own yet, so nothing breaks. The word bank (`read/bank.js`) and the text tools (`read/book-format.js`) stay, since the rest of the app uses them. `sync.js ACCOUNT_KINDS` keeps the reader's kinds until our backend (step 4) decides which kinds it accepts.

## 4 Dec 2026 – Other languages: in step 5, with our own catalogue (Rafael)

Item 22 of the parking list moves to step 5. The language picker will show only Italian and Kazakh, because our catalogue (the courses our server offers) will list only those; the other languages' files stay in place until then (details: `parked/README.md`).

## 4 Dec 2026 – Whisper stays in place, inactive (Rafael)

Item 18 of the parking list: Whisper is not moved to `parked/`. It is woven into the speech module, which stays, and it switches itself off without its model files, which our hosting doesn't have. Decided again in phase 3 (see `parked/README.md`).

## 4 Dec 2026 – Parked, not deleted: what stays in the app (approved by Rafael)

Replaces the list of 3 Dec 2026, which deleted features. Features not needed yet are **parked**: their code (with its tests) moves to `parked/`, the app no longer loads it, and its menu rows and links come out. Each comes back in its phase. The git history (commit `2130fd2`) is the backup.

**Stays in the app:**
1. Learning engine: lessons, path, FSRS timing, placement, the 18 games, typed answers, letters and scripts, the session summary.
2. The tabs Home, Study and Knowledge: words, grammar points (ideas), days, streak, statistics.
3. The grammar book: back, reading the app's own grammar files; it stays in Explore (Rafael, 6 Dec 2026).
4. Courses: Italian, Kazakh (starter), Dutch (as test data only).
5. Your own packs: Add your own pack by hand and the pack editor (its server part in step 4).
6. Settings: language, study settings, sound and speech (the phone's own recognizer), appearance and themes, downloads, sync, your data, account, about, install.
7. Admin: sample learner, pictures, first run, design system page.
8. The try-out without an account and the first-run welcome.
9. The mascot Tinta, until the golden eagle replaces it.
10. Look sync and bug reports (our server takes them over in step 4).
11. Landing page, privacy, terms and the two test pages: back, unlinked for now.

**Parked (with when each comes back):**
12. AI: ask your AI, own key, the AI tab, practice with AI, connecting an AI (phase 6).
13. Push reminders (phase 4, on our server).
14. The book reader and library: books, woven texts, highlights (phase 6, stories).
15. Anki import (phase 6, own word lists); its row in Add your own pack goes until then.
16. Community and Explore: shared packs and books, requests, likes, reports, grammar suggestions (not in the strategy; decided later).
17. The on-device translator (not in the strategy; decided later).
18. Whisper, speech recognition on the device (until a Kazakh recognizer is tested, phase 3).
19. The pricing page (becomes "Support us" later).
20. Cloud storage (no plan to bring it back; progress goes with the account).
21. Admin feature flags and "see as learner" (with our server).
22. The other ~115 languages' course files (one language at a time, when Rafael wants them).
23. Lexicommons' old server (`src/`), as the model for our own server in step 4.

Reason: Rafael wants nothing lost and the app small; the strategy needs several of these features in later phases.

## 3 Dec 2026 – Lexicommons brought in unchanged, at commit 2130fd2

The base is Lexicommons' public repository at commit `2130fd21e18de3c3a30cf3f46dcde929ce45547f` (12 Nov 2026), the same version as the copy downloaded earlier (every file compared: identical). It was copied in unchanged, in its own layout (`public/`, `src/`, `scripts/`, `packs/`, `library/`, `migrations/`, its docs in `docs/`), so that this commit shows exactly what came from Lexicommons and every later change is visible against it. Left out: its `.git` and `.github` folders, and its README, rulebook, licence files, contributing and security notes (our own replace them; its rulebook and content licence are kept in `docs/`). Restructuring into the planned layout (`app/`, `plugin/`, `tests/`) happens while stripping it down. Reason: a clean starting point that can be compared with Lexicommons at any time.

## 3 Dec 2026 – Tests run in GitHub Actions

Every push runs all `scripts/test-*.mjs` (each passes when it exits with 0) on Node 24 after `npm ci`; the summary lists the failures and the logs are kept 14 days. The browser checks (`scripts/*-check.mjs`) need a running app and are added once the app runs on our own backend. Reason: Claude's workspace can't install packages, and a test that only runs on one machine protects nothing.

## 3 Dec 2026 – Open source in the ABH organisation

The app and its backend plugin live in the public repository `altai-blue-horizon/language-app` under AGPL-3.0; course content is CC BY-SA 4.0. Reason: Lexicommons' licences require it for a changed version used by others, and it fits a nonprofit. The ABH website repository stays private.

## 3 Dec 2026 – One-time copy of Lexicommons

The Lexicommons code is copied once and from then on maintained here; its later releases are not merged. Reason: the changes are deep (backend, sign-in, memory and tier rules, exercises, identity), so merging every release would clash constantly; Lexicommons also publishes each release as one large commit. Useful later fixes can be compared and picked up by hand.

## 3 Dec 2026 – ABH hosting with a WordPress plugin as backend

The app runs on the ABH hosting (iTools) at `/app/`; the backend is the WordPress plugin `abh-learn`, extended with the jobs the app needs. Reason: the Lexicommons app does all learning on the phone and needs only about 15 server jobs for the core (accounts, sync files, progress clears, error reports); the plugin from the earlier beta already covers about two thirds of them, keeps everything in one place, and reuses the GitHub → FTPS deploy. Limits: fine for hundreds to a few thousand active learners; because the backend only stores accounts and files, it can move to a bigger server later without changing the app. Rejected: Cloudflare (Lexicommons' own platform), as it would add a separate service and a DNS move for little gain once sign-in is replaced anyway.

## 15 Dec 2026: Word pictures come from ARASAAC only (Rafael)

OpenMoji covered about 260 of Italian A1's 798 words, many only roughly. ARASAAC (over 13,500 pictograms, made for communication and language support, with verbs, adjectives and small words) covers far more. Its licence, CC BY-NC-SA 4.0, forbids commercial use of the pictures, unlike our CC BY-SA content; Rafael accepted that. Pictures are credited in NOTICE and in the app. No other picture source is mixed in for now, so the app keeps one look.

## 15 Dec 2026: How ARASAAC's pictures are built in

- **A folder of their own** (`public/pictograms/`), with one list per language (`it.json`), not in the packs: the packs are CC BY-SA, the pictures CC BY-NC-SA, and the two must stay separable.
- **The list says for each word or phrase:** a picture that may be the question; a picture for the card only (`card`), when it also fits another word (*medico* and *dottore*) or is a symbol nobody could guess; or `null`, looked at and none fits. `null` also keeps Lexicommons' drawing away, so a finished unit has one look. A word the list doesn't name isn't done yet and keeps its old drawing.
- **The files** are ARASAAC's 300-pixel PNGs reduced to 64 colours (about 6 KB each), always on white, because their outlines are black. They are kept on the phone with the word pictures, all of a language's at once (about 0.6 MB for two units; about 6 MB when all of A1 is in, to be looked at again then).

## 17 Dec 2026: Italian A1 completed, two units of their own

- ***Paesi e nazionalità*** (Lugano) takes the lessons *Paesi e lingue* and *Di che nazionalità sei?* out of *A scuola d'italiano*, and ***La salute*** (Pescara) takes *Dal medico* out of *In posta e in banca*. The sentences keep their ids, so nobody's answers are lost. The order is now viaggio, scuola, paesi, servizi, salute, la-spesa. The first-lesson speaking task no longer needs a country's name, which is taught one unit later.
- **A word with two senses is taught as a phrase the second time** (*il primo* = the first course, beside *primo* = first; *un secondo* beside *secondo*), because a word has one entry and one meaning in the pack. The pronouns *gli, le, vi, ne* are taught as phrases with *piacere* (*gli piace*, *ne vorrei*), which is how they're met at A1.
- **A word that begins with a vowel needs one sentence without its article** (*la mia auto*, not only *l'auto*): the course check only counts a word as used in its plain form.
- **All of A1's pictures are kept on the phone at once:** 1,067 files, 6.4 MB, fetched in the background a few at a time, as Lexicommons' were. That is about the size of two photos; looked at again if it turns out to be too much on a slow connection.

## 17 Dec 2026: The clean-up before the hub (Rafael: "no patchwork")

- **Parked whole, not hidden:** Explore and packs, More ways to study, the sample learner, Lexicommons' drawings and the other languages' courses (`parked/README.md`, items 22 and 27–30). Screens, settings, styles, wording and links went together; what only they used went with them.
- **Tests of the old engine keep their Dutch course, from `parked/`,** through one helper (`scripts/fixtures/courses.mjs`). Moving some 35 tests to Italian now would be work thrown away: they test the old lessons and Practice, which leave at the switch (step 7). What the hub keeps is tested on Italian or made-up content.
- **No second name for stores:** with the sample learner and the try-out gone, every store has one name, unchanged, so nobody's answers move.

## 17 Dec 2026: Learning a set, how the strategy's rules are read (corrected the same evening)

An audit against the strategy found rules the code had added. Removed: no one-letter slip in words under 4 letters, another form or a
same-meaning word asked again without a miss, a hand-set stability for passed words, several tiers on one answer, a word planted by
speaking, a heard word one letter off counted right. Kept, as how a rule is carried out: choices leave out words that could also be right
(lì, là); a word is in the first set that has it; "a few questions later" is three. The full list: `docs/vocab-checklist.md`.

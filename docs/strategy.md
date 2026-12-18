# Language app – learning strategy

Copied from the working document on 3 Dec 2026. How learning works in the app. Every later decision and every line of code is checked against this document; a change to the rules is made here first.

## Purpose and users

**Mission:** make languages accessible to everyone, especially underserved ones, in a way that is fun and really works.

- **Main user:** systematic learners of any language who find Duolingo too shallow and Anki too dry (grammar fans, Memrise users). They shape the product: depth, grammar, freedom.
- **First niche:** serious learners of underserved languages, Kazakh first (people heading to Kazakhstan or Mongolia, diaspora, volunteers).
- **Mission goal:** a learning tool for the children in Ulgii (English first, later more), the reason ABH builds the app.
- Everyone else is welcome, but doesn't drive decisions.
- **Nonprofit** for now, run by ABH. Later possibly donations that unlock goodies (e.g. a supporter badge, special avatar items): cosmetic only, never an advantage in learning, and coins are never sold.

## Core principles

- **Simple and intuitive.** A first-time user understands every screen without explanation. Every feature must earn the complexity it adds.
- **Learners set their own speed.** Nothing blocks progress; the app informs and suggests, the learner decides.
- **Rules before code.** A rule is decided and written here first, then built, then held by a test.
- **Base:** the Lexicommons shell and learning engine (FSRS, evidence store, games), adapted carefully. Languages are added one at a time.
- **Lean content.** No padding: fast learners must be able to move fast.

## Four kinds of practice

The app teaches the whole language, not just its words (Rafael, 13 Dec 2026: "the app should really be holistic"). It follows the best-supported framework for course design, Nation's four strands: a balanced course gives roughly equal time to

| Strand | What the learner does | In the app |
| --- | --- | --- |
| **Input** | reads and listens to understand something | the Reading and Listening hubs: stories, dialogues, podcasts, songs |
| **Output** | says or writes something so that someone understands | output tasks; speaking and writing in the hubs |
| **Study** | deliberate work on words, forms and grammar | the Vocabulary, Grammar and Mixed hubs |
| **Fluency** | uses what is already well known, fast | later: timed rounds of well-known items |

Language apps mostly offer study and a little input; real ability needs all four. Research behind it: spaced retrieval (the scheduler), explicit grammar beats hidden grammar (rule cards), input needs about 95–98% known words to teach (stories built from known words), recognising and producing are separate skills (the four memories), and chunks build fluency (phrases as items).

- **Measured:** anonymous measuring counts the time spent in each strand, so the balance can be checked and tuned.

The hubs are where each strand lives (The concept, below); the Vocabulary hub, the first, is the study strand alone.

## The concept: hubs and the map (Rafael, 15 Dec 2026)

The app is a set of independent hubs joined by a main path, the map. It serves different learners with one set of content: the path follower, the flashcard user, the self-directed learner who picks hubs and topics, and the quick learner who wants short sessions. (Replaces the Learn and Practice tabs, Lexicommons' lesson loop and the four memories per word; the earlier sections are kept in `docs/strategy-before-15-dec-2026.md` as reference for the hubs still to come.)

- **One course per language feeds every hub,** in one good learning order (units, then word sets, grammar points, texts).
- **The hubs,** launched one at a time: Vocabulary (first), Mixed, Grammar, Reading, Listening. Each hub works independently, has its own content, and gives full control over what to learn. What you do in one hub never moves another hub's memory.
- **The map** is a view over all hubs: it lines up the hubs' circles in a logical order; tapping a circle opens that hub's own session; the map has no sessions of its own. A circle is empty (not started) or shows its tier; the map's "next" is the first circle not started. Everything can be skipped and nothing blocks. A circle done in its hub counts on the map, and the other way round.
- **What comes back:** words (Vocabulary) and grammar points (Grammar) come back when due. Mixed has nothing due: earlier material comes back inside later circles, as in Duolingo. Stories and podcasts are never due and never pressure; they can be repeated freely, and their tier grows when you come back on a later day and pass a short check.
- **Groups** (word sets, grammar topics, story collections) show the tier most of their items reached (80%).
- **Later hubs** (decided, to be designed when their turn comes): Mixed (Duolingo-style exercises only; introduces its own words; progress by circles and a score, not by word memories); Grammar (drills: verb forms in a text, conjugation tables, transforming sentences, cases and suffixes, finding the mistake; a tier per grammar point; a sentence answer counts for a point only when it really tests it); Reading and Listening (texts and pieces placed on the map after the units whose words they use; a tier per text by rereading on later days with a varied check). A sandbox hub for learners' own sets (create, import) comes later too.

## The first launch: the Vocabulary hub and the map (Rafael, 15 Dec 2026)

Published as soon as it's done right: the Vocabulary hub, a map holding only its word sets, Statistics and the profile. Children's mode and own sets come later. Mockups: canvas "Blue Horizon app – Vocabulary hub and map" (https://claude.ai/artifact/4DjDcpH26uPuFaPooJnoBM), approved 15 Dec 2026.

- **The app:** three tabs at the bottom, Map, Vocabulary and Statistics; the profile at the top right (it replaces Me and holds the settings for now). All numbers live in Statistics only. A clean look without the landscape stripes.
- **Items:** words and fixed phrases (*piacere mio*, *per favore*). Forms belong to Grammar.
- **Sets:** topic sets in the course's order, which the map follows; in the hub any set can be opened. For Italian at launch: the lessons of Italian A1 as they are in the app now become the word sets.
- **Learning a set:** batches of new words (3, 5, 8 or 10; default 5). Each word is exercised several times in the session, as on Memrise, and gets harder only when answered right (Rafael, 17 Dec 2026): its card (picture, word, sound, meaning, forms); recognise it twice (choose its picture or meaning, once from the word, once from its sound); find it twice (choose the Italian word; build it from letter tiles, a phrase from word tiles; a word of one or two letters is chosen twice); type it twice from its meaning or picture, never from its sound, with at least 4 other questions between the two (where the batch has none left, quick questions on its planted words stand between, and count nothing). Where speaking is on, saying it right can stand in for one find-it answer, never for a typing. Then it's planted: tier 1 (bronze), and back the next day. A miss shows the answer; the word steps back one level and needs one right answer there, keeping the right answers it had. A second miss shows its card again; after a third it leaves the batch unplanted and comes first in the next one. When a batch is planted, the app offers the next one.
- **Reviews:** a separate button with the due words, the most likely forgotten first; 10, 20, 50 or all (default 20), and "more due: continue?" at the end. Every review asks the word from memory: typed from its meaning, picture or sound, or said where speaking is on, the exercise turning (Rafael, 17 Dec 2026: choices and tiles only teach, while learning and after a miss). A miss shows the answer and its sound, drops the tier one step, and the word comes back later in the same review, first to choose or build, then typed until right; those repairs prove nothing.
- **One memory per word,** on one fixed scale (Rafael, 17 Dec 2026): a word comes back when its next tier can be proven, 1 day after it's planted, then 2 days, 4 days, a week, 2 weeks, a month, 2, 4 and 8 months; the day after a miss. Among the words due, the most likely forgotten come first (FSRS's estimate). Every answer is stored as raw evidence; the memory and tier are derived from it.
- **Ten tiers, proven, not predicted:** a tier is reached by remembering the word across a gap of the learner's days since its last answer: 1 planted, 2 after 1 day, 3 after 2 days, 4 after 4 days, 5 after 1 week, 6 after 2 weeks, 7 after 1 month, 8 after 2 months, 9 after 4 months, 10 after 8 months. Same-day repeats add nothing; a miss lowers the tier one step, never below 1, and at most one step a day (Rafael, 17 Dec 2026). Only recall (typed or said from memory) proves a tier, so every review asks for it (Rafael, 17 Dec 2026, replacing the stages recognise / find it / recall by tier). The tier names and look come with the badge design; every badge shows its number.
- **What counts:** a right answer from memory is good, a wrong one again; no in-between grade. Help (letter or word tiles, a hint, the answer shown) teaches but proves no tier. A choice needs at least 4 options. A typing slip (an accent, one letter) is "almost": a second try, and right then counts; a slip that makes another real word is wrong.
- **Progress:** a big number for the words you can recall (tier 5+), a smaller one for all words learned (tier 1+), the due count; each word and set shows its tier; a set's tier is its weakest word's, and a set with a word not planted yet has none (Rafael, 17 Dec 2026). A word's page shows its picture, sound, forms, tier, next review and history.
- **Skipping known words:** "I know this" on a word's card, checked by typing it once; "Test me on this set" for many at once (each word typed once). Passed words start at tier 5.
- **Pictures:** ARASAAC's pictograms only, for now (Rafael, 15 Dec 2026; earlier OpenMoji). Licence CC BY-NC-SA 4.0: credited in NOTICE and in the app (author Sergio Palao, origin ARASAAC, owner the Government of Aragon); they may not be used commercially, unlike our CC BY-SA content. Claude checks each picture before it goes into the app (Rafael, 15 Dec 2026: "audit this step yourself"). A picture that could also mean another word is shown on the word's card and beside its English, never as the question. AI-made pictures in ABH's design later. A word without a picture is asked in words.
- **Sound:** the phone's own voice at launch; recordings later (needed for Kazakh).
- **Speaking:** an option, off by default; when on, any session can skip it ("can't speak now"). A recognizer that doesn't understand gets one more try; not understood again, it counts as "couldn't check" and moves nothing; understood but different is a miss.
- **Existing learner data:** a clean start in the hub; old answers stay stored and backed up.
- **Parked for the launch:** the unit's stops (lessons, story, speed round, speaking task, unit test), Lexicommons' Practice, lesson loop and quick session, and the Dutch content with its tests (moved to our content first). A cleanup session follows once the app works.
- **The sweet spot** (Rafael, 15 Dec 2026), checked with simulated learners, then measured: about 80–90% right answers in a session; new words keep coming, even with a backlog; few questions on words already safe; tiers climb at the pace the learner's own answers show and stay true (a word at tier 5 or up is still right about 90% of the time when it's due).

## Audio, typing and offline

- **Course audio as stored files** (every lesson word and sentence), synthetic voices first, open recordings where licences allow; the phone's voice only as a fallback.
- **Speaking exercises:** an option, off by default (The first launch); for Kazakh only once a recognizer is tested.
- **Kazakh typing:** a row with the special letters (ә ғ қ ң ө ұ ү һ і) above the keyboard; a close letter counts as "almost" unless it makes another real word. The app suggests installing the Kazakh keyboard once.
- **Offline is a requirement:** learning works fully without internet; sign-up, groups, leaderboards, AI and new downloads need a connection. Audio is kept per unit to save space.

## Learners and accounts

- **Open to everyone in the end; hidden at first** for testing (site gate and invite-only sign-up, both switches).
- **Sign-in with nickname or email, plus a password,** on WordPress user accounts: passwords stored only as secure hashes, limited wrong attempts, tested. Passkeys can be added later as an option.
- **Password reset:** by email link; for nickname-only accounts by an admin (later a group leader).
- **Groups with leaders** (e.g. teachers): invite codes, password resets, the group's progress. Later group rankings and a global leaderboard; children are not shown on the global leaderboard.
- **Teachers (groups phase):** assignments of units, lessons, word lists or drills with a due date, shown as highlighted tasks and counting toward quests; teachers see totals per child, not answers. Class word lists created or imported and pushed to the group. Shared devices: quick switching between children's accounts on one phone or tablet (avatar plus a simple PIN), progress kept separate, offline included. Idea for later: a classroom mode on a projector.
- **Children's mode and adult mode.** Content items can be tagged (e.g. adult topics, slang, strong language). Adult mode includes real-life language: adult topics by default, slang and curse words as an opt-in switch, since they matter for real use. Children's mode (set automatically on accounts created by an adult) never shows tagged items; it has fewer menus, no leaderboards outside the group, no friends with strangers, audio and icon instructions, and short sessions. Courses for children are child-friendly from the start. Later: an optional daily screen-time limit set by a parent or teacher.
- **Interface language:** the phone's language when available, otherwise chosen at the start, changeable in settings. English at launch; the translation system ready from day one; a Kazakh interface before the English course for children. Each course is "from X to Y"; explanations are written per interface language.
- **Children's privacy:** as little data as possible (nickname, no real name, email, photos or location); never public; leaders see progress, not answers; children's accounts created by an adult with an invite code; deletion on request; a plain-words privacy notice. Legal details (Swiss law, GDPR, Mongolian law) checked before the app opens to children.
- **Children in view from the start** (Rafael, 13 Dec 2026): every new screen's mockup shows children's mode beside it, and once the first unit works a small pilot with a few children or teachers from the ABH network tries it, long before phase 5.

## Content

- **Kazakh:** standard Kazakh as the base; Ulgii variants as notes and accepted answers, checked by the ABH team (e.g. answering the phone: алло in standard use, бар ма? in Ulgii, a literal Mongolian borrowing). Cyrillic is the main script; a switch shows Latin instead (or either small beneath the other). Latin text is generated from Cyrillic with a conversion table using the 2021 alphabet, so a future change only updates the table. Register (сіз / сен, and *Lei* / *tu* in Italian) is taught deliberately, with culture notes; the course plans where the switch happens (in Italian: *tu* first, *Lei* when the first unit needs it, e.g. ordering at a bar), never met by accident (13 Dec 2026).
- **Idea for later: community recordings.** Native speakers record course words and sentences in the app under an open licence; recordings are checked before use; children don't record without an adult's consent.
- **Content pipeline:** (1) curriculum per level; (2) Claude drafts units as pack files; (3) automatic checks, then a separate AI review with a fixed checklist, recorded with the pack (Rafael, 13 Dec 2026: AI only for now, for every language, until someone takes over the app, as Lexicommons did; revisited before the first children use Kazakh content); (4) publish through the editor. Learners can report mistakes.
- **Courses are extended, improved and revised regularly,** guided by learner reports and by which items most learners get wrong.
- **Sustainability:** costs near zero for now (hosting already paid, no paid AI); later costs (voices, hosting) covered by ABH, donations or grants. The app must not depend on one person: the rulebook and docs let others continue, the code is public, and content review is a shareable role.
- **Pack files and an editor, one source of truth.** Courses are pack files as in Lexicommons; the in-app editor edits the pack itself. Editor changes, imported files and AI-written content all pass the same checks before going live. Changes are drafts until published; earlier versions can be restored.
- **First languages:** Italian and Kazakh. English for Kazakh speakers later.
- **Curriculum by CEFR level:** each course is planned as a syllabus mapped to A1–C2 (what each unit teaches); levels are visible on the Learn map and in statistics. Each unit has its place, its "needs" and whether it is optional from the start (see The Learn map).
- **Culture:** cultural notes and content (e.g. Kazakhstan, Bayan-Ulgii, the Italian-speaking world) are part of the courses; facts to learn are optional knowledge stops on the Learn map.
- **Own word lists:** learners can import vocabulary (tab-separated lists, Anki decks), create their own sets, keep them online and share them.
- **Reference section:** look up any verb's full conjugation or any word's endings, also outside the course.
- **Courses grow by adding units** (written by hand or with AI help, through the editor or as files).
- **Open material** (books, audio, songs) always keeps its licence and credit.

## Identity

The app has its own character, not a reskin of Lexicommons.

- **One design system, several themes:** buttons, layout and functions stay exactly the same; themes change colours, fonts, backgrounds, decorations and mascot style. Planned themes: NGO (clean, corporate), Kazakh, Mongolian, School. One theme is finished first, the others follow. The NGO theme is the first: Blue Horizon (and Altai night after dark) wear ABH's design system "Altai Blue Horizon": its colours, Literata headings and Onest text, flat shapes with its smaller corners (Rafael, 13 Dec 2026; the landscape band under a page's title came off the same evening, for now: thin strips read as a glitch on the dark theme). A theme may change shapes like these; what a button does and where it is stay the same.
- **Mascots:** animals from Mongolia, with the golden eagle as the main mascot.
- **Name:** to brainstorm later.

**Start:** the first phases use Lexicommons' design and word pictures (credited); the own identity (themes, mascots, art) comes later. Word pictures can then be extended in the same style; the mascots get their own look, ideally set by an artist from the region.

**Design rules:** animations stay light and never block a tap; pictures and audio load per unit. Phones in the target regions are mostly capable and village internet is good, so the real need is offline use when people leave network coverage. **Accessibility:** tiers never shown by colour alone (each also has a shape or symbol), adjustable text size, good contrast, large touch targets, audio instructions for children who can't yet read the interface.

## Measuring what works

A few anonymous numbers guide course revision and what to build next.

- **Measured:** learners active after 1, 7 and 30 days; items reaching higher tiers per week and memory health; where learners stop; items and exercises with the most mistakes; use of Learn vs. Practice, drills and session sizes.
- **Rules:** counts only, never content; children's data only as group totals; a visible, switchable setting (on by default for adults); stored on the app's own server, no third-party trackers.

## Hosting

- **ABH hosting (iTools).** The app's files are served from the hosting at the app's own address (`app.altai-blue-horizon.org`; decided by Rafael on 7 Dec 2026); the backend is the adapted WordPress plugin `abh-learn`; course packs, pictures and audio are plain files; deploy stays GitHub Actions → FTPS.
- **The backend's jobs (about 15):** sign-up, login, logout, password change and reset (on WordPress user accounts), account info, export and deletion, storing progress files for sync, clearing progress with undo, error reports. Learning itself runs on the phone.
- **Limits:** fine for hundreds to a few thousand active learners; WordPress updates are checked before going live; regular backups. Because the backend only stores accounts and files, it can move to a bigger server later without changing the app.
- **Later:** connecting learners' own AI needs extra work in PHP (phase 6).

**Relation to Lexicommons:** a one-time copy. The code is fully ABH's from then on; the rulebook records the Lexicommons version it started from, so later improvements can be compared and picked up by hand.

**Open source:** the app and the `abh-learn` plugin live in a public repository in the ABH GitHub organisation (altai-blue-horizon) under AGPL; all course content is CC BY-SA. Lexicommons is credited clearly, and others (Lexicommons' creator included) are welcome to take inspiration from the project. The ABH website repository stays private.

## Phases

Each phase ends with a usable, tested app; nothing from a later phase is started early. One exception (Rafael, 10 Dec 2026): the content of the first Italian A1 units is written alongside phase 1 (from 13 Dec 2026: a full first unit, Roma, with all its stops), so that the phase 1 test runs on our own course; phase 2's tools and new exercises (editor, import, building forms, transform, find the mistake) still wait for phase 1.

| Phase | Goal | Contains | Done when |
| --- | --- | --- | --- |
| 0. Foundation | Base runs | Lexicommons stripped down, rulebook, backend jobs added to the abh-learn plugin | The stripped app runs at its own address on the ABH hosting; a test account logs in, learns and syncs between two devices |
| 1. Core (MVP) | Learning works | The Vocabulary hub and the map with its word sets, Statistics, the profile (The first launch); Italian A1 as word sets with ARASAAC pictures | Rafael has learned with it on his phone on staging and approved it; the first live deploy, his account moved (a clean start in the hub) |
| 2. Italian | First real course (test language); the Mixed hub | the rest of the A1 curriculum (units with their full paths) and optional units, the Knowledge mode with the first knowledge stops, editor and import, building forms, transform, find the mistake | A tester finishes A1 |
| 3. Motivation | Retention | Streak flames, quests, achievements, Me page, notifications, avatar, coins, concept budget | Testers return more often (measured) |
| 4. Kazakh | Main language | Script course and switch, ending builder, letter row, audio, Ulgii variants, Kazakh A1 checked by the ABH team | First Kazakh learners from ABH |
| 5. Groups and children | Ulgii and classes | Groups, leaders, assignments, class lists, shared devices, children's mode, privacy check | A first class uses it |
| 6. Depth | Rich app | Stories, dialogues, podcasts, reference, own lists, friends, leagues, culture, community recordings, English for Kazakh speakers | — |

Kazakh comes after Motivation (Rafael, 14 Dec 2026): the app is fixed and built first, so Kazakh lands on a finished product, still before the groups and children that need its content. Italian comes first as the test language: problems in the core show up faster in a well-known language, before Kazakh content that needs native-speaker checks is built on top.

## Open questions

- [ ] Later hubs: Mixed (what a circle shows; how it repeats through progress), Grammar, Reading, Listening, each designed when its turn comes; the unit redesign; children's mode; a sandbox hub for own sets.

- [x] The end of a lesson (Rafael, 14 Dec 2026): a separate summary page (canvas, "End of a lesson · A") with a touch of C: a "Bravo!" heading with sparkles and the climbed badges shining briefly; it shows the lesson's progress (x of y met), the words met today (at Bronze) and the words that climbed a tier, never tallies.
- [x] Exact tier boundaries (Rafael, 10 Dec 2026: about ×3 per tier, see Practice and timing).
- [x] Tier colours and symbols (Rafael, 10 Dec 2026: metals and gems with numbered badges, see Practice and timing; 14 Dec 2026: look B, metals as coins (plain, beaded, sunburst, hex) and gems as cut stones (oval, emerald, trillion, brilliant), each with its number; canvas row "14 Dec · tiers that look like treasure").
- [x] How the tier system is explained in the app (Rafael, 10 Dec 2026: one card at the first Practice, the ladder one tap away).
- [x] A better name for Repeat: **Practice** (Rafael, 10 Dec 2026).
- [ ] The Learn map: one map per level (A1, A2 …) or one map for all; how the placement test works on a network. To be decided with mockups.
- [ ] Which areas each course's map shows (for Kazakh: Kazakhstan, Bayan-Ulgii, other regions where Kazakh is spoken), decided with the ABH team.
- [ ] Design of the Practice path, the end of a lesson and the streak colours, in the mockup phase.

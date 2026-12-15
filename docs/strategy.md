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
| **Input** | reads and listens to understand something | the unit's story or dialogue; later the reading section, podcasts, songs |
| **Output** | says or writes something so that someone understands | the unit's output task; speaking and writing exercises |
| **Study** | deliberate work on words, forms and grammar | lessons, Practice, drills, rule cards |
| **Fluency** | uses what is already well known, fast | the unit's speed round; later timed Practice of high-tier items |

Language apps mostly offer study and a little input; real ability needs all four. Research behind it: spaced retrieval (the scheduler), explicit grammar beats hidden grammar (rule cards), input needs about 95–98% known words to teach (stories built from known words), recognising and producing are separate skills (the four memories), and chunks build fluency (phrases as items).

- **A unit is a place on the map with its own path** (Rafael, 13 Dec 2026), like one unit in Duolingo: tapping the place opens a panel with the unit's path; in the path view the same stops are part of the whole path. A unit is bigger than a few words: about 40–60 new items in 3–4 lessons, so a level (A1) has about 10–15 places.
- **A unit has a can-do goal** in plain words ("Order a coffee and pay"). Its path mixes the four strands in between the lessons, e.g. lesson 1 → lesson 2 → story → lesson 3 → speaking → speed round: a **story or dialogue** made only of words the learner knows (input), an **output task** (output), the **lessons** (study) and a **speed round** of the unit's items (fluency).
- **The stops go in order, and the whole path opens the next places** (Rafael chose A, 13 Dec 2026). The can-do comes with the last stop and is added to "What you can do" (Me). The test-out still skips a whole unit and placement starts further on, so nothing really blocks.
- **"Can't speak now":** every speaking stop offers the written version of the same task, so no one is stuck without a microphone or before a language has speech recognition; the stop counts the same, while the answer trains writing, not speaking (four memories, Rafael 14 Dec 2026).
- **The speed round:** only well-known items of the unit, answered fast against a timer (about 60 seconds), with the score to beat next time; mistakes don't lower tiers; it can run without a timer (children, or by choice).
- **The can-do check** is the unit's last stop (Rafael, 13 Dec 2026): a short mix of real tasks, understand (a dialogue or story heard or read, with questions), respond (a turn in a dialogue) and say it (spoken and checked by the on-device recognizer; with "Can't speak now", written and checked). Only answers the app checks itself count; self-rating is practice and never earns a can-do. The result names each part ("ask how someone is ✓, say goodbye politely: almost"), and a missed part can become the Practice path's next focus.
- **One unit test** (Rafael, 13 Dec 2026): the test-out, the can-do check and "Prove it" are one test with one set of rules, met in three places: as the unit's last stop, as "Skip this unit", and as "Refresh" later. A separate **"Test myself"** (like Quizlet's test) lets learners test themselves on anything they choose (a unit, a lesson, difficult words, a pattern, a tier), with the length and question types they pick; it counts as practice, never as proof, and earns no can-do.
- **Units wear tiers too** (Rafael, 13 Dec 2026): a unit has the same 8 tiers as words, the tier that 80% of its items have reached (Rafael chose A), so one slipped word doesn't sink it. It replaces unit levels, Legendary and the glow; the can-do stays earned through the unit test, and the unit's tier shows how fresh it is.
- **Progress is shown as what learners can do,** not as lessons ticked off. Nothing shows progress that memory doesn't back.
- **Measured:** anonymous measuring counts the time spent in each strand, so the balance can be checked and tuned.

## Learn and Practice

Practice was called Repeat until 10 Dec 2026.

Practice is the default and Learn is the choice. Learn moves you forward; Practice keeps what you learned.

- **Both have a path,** and learners see it often.
- **Practice** shows what is due. Later it offers focused choices (words only, verb drills such as "present tense" or "essere", lesson-style mix, one tense such as the subjunctive) and possibly a proposed repetition path.
- **A large due pile** shows a warning before a new lesson. It never blocks.
- **Mixing:** Practice mixes topics and kinds of items moderately; research finds mixing helps on average but not always, so no rule maximises it (13 Dec 2026).
- **Slipping** means an item overdue by more than a day (its recall chance below 90%).
- **Extra practice** of items that aren't due is always allowed and counts by what it is worth (FSRS): early right answers add little, due ones a lot, mistakes always count; on the same day a right answer adds nothing. This leaves nothing to farm.

**The Practice section** has three parts: a Practice path made of short paths of 5 stops with a focus, at the heart of the Practice tab (Rafael, 13 Dec 2026). The stops vary and use only known material: a review of due items, a lesson-style replay of known items in new sentences, a known story again with its questions reordered, a speed round, and a climb check whose passed words climb a tier; so Practice trains all four strands, not only study. Finishing a path raises a counter ("Paths solved: 12") and a new one appears, with a focus the learner chooses (a grammar point, a topic, difficult words) or one the system picks, both always possible (Rafael, 13 Dec 2026); a main Practice button that picks the most pressing items (due first, weakest first); and menus for focused drills on a chosen topic (e.g. *por* vs. *para*, "Verbs → present tense").

**On the Learn path,** each unit shows its tier, and the unit test can be taken at any time.

**Session size** is one setting for both modes, the length of a session in questions: Standard (default) 15, Medium 25 or Big 40, in Learn and in Practice alike, about 4, 6 or 9 minutes (14 seconds a question, an estimate until answer times are measured). The learner chooses how long; the app chooses how many new items go in (Lessons and sessions, below). Mistakes come back once before the end; another session can always follow. The minutes shown come from measured answer times, not from this estimate (Rafael, 13 Dec 2026). (Replaces Small, Medium and Large with 5, 7 or 9 new items and 25, 35 or 45 questions: too long, and progress shouldn't be a fixed number of new items; Rafael, 13 Dec 2026.)

## The app's tabs

Decided with Rafael on 10 Dec 2026, to be tried and changed quickly if it doesn't work (the tabs are defined in one place).

| Tab | Its job |
| --- | --- |
| **Practice** (home) | Keep what you know: today's flame and what is due with one big Practice button, the treasure shelf (one row: how many words in each tier, tap for Me), the Practice path with its focus, focus choices, what is slipping, and one card with the next unit on the map |
| **Learn** | The Learn map: new units, optional dead ends, knowledge stops; kept for momentum, no reference material on it |
| **Me** | Your words, your statistics, progress over time and "My grammar" (every pattern met, with its rule card and strength; "Practise this"); later achievements and avatar |

- **The app always opens on Practice.** When nothing is due (a newcomer, or all caught up), its top card becomes "Learn your first words" or "Learn something new" and leads to the map, so it never looks empty.
- **What you know:** Practice shows only a short line; everything else lives in Me.
- **Grammar** is also reached where it is met: a lesson's idea button and a word's page.
- **Explore** comes back as a fourth tab once it has real content (the reference, stories, own word lists); until then "Add your own pack" is in Settings → Courses.
- **Settings** stays as the gear.

## The Learn map

The Learn path is a network, shown as a map of the country where the language is spoken (Rafael, 10 Dec 2026). Learners choose their own way through it; only real dependencies set an order.

- **Units form a network.** Each unit lists the units it builds on ("needs"). A unit opens when the units it needs are done; test-out still opens any unit at any time. Grammar keeps its real order through these links (the past tense needs *avere*); everything else is free.
- **Optional units are dead ends:** extra words, extra verbs, places, knowledge. Nothing required builds on them, so skipping one changes nothing.
- **The map is drawn from the course data, never by hand.** Each unit has a place (a city or region); its dot sits at that place's coordinates, several units in one place are grouped around it, and the lines are the "needs" links. Moving a unit means changing its place, reordering means changing its "needs", adding or removing a unit means adding or removing its entry; the map redraws itself.
- **Moving or removing never touches progress:** progress belongs to the fixed IDs of units and items, never to their position. A removed unit's answers stay kept.
- **Automatic checks on the course data:** no circles in the links, every unit reachable from the start, nothing required depends on an optional unit, and a unit's sentences only use words from the units it needs (so a learner who came by any route knows them).
- **The look:** a metro-style map (dots and lines) over the country's outline, with the neighbouring countries in grey (e.g. Italy with Ticino and Switzerland). The outline comes from open map data (Natural Earth, public domain), turned into one picture by our own script when the app is built: no online map service, works offline. An artist's map can replace it later without other changes. Colours from the theme, never colour alone. What is due in Practice and each unit's strength stay visible on top of the map.
- **The map works like a map app** (Rafael, 13 Dec 2026): pinch to zoom, drag to move; it opens zoomed in on where the learner is.
- **A path view of the same network** (Rafael, 13 Dec 2026): a switch on the Learn tab shows the units as a classic path (a vertical list in the plan's order, open units first, optional ones as side branches) for learners who prefer it to the map. It is drawn from the same course data and the same rules, so both views always agree.
- **Place names are language:** cities, countries and their adjectives (*Roma*, *la Svizzera*, *svizzero*, *a Roma*, *in Italia*) are normal words in normal units; the map's labels are words being learned.
- **Knowledge is optional.** Facts about the country (flags, capitals, regions, rivers, culture) are knowledge stops at places on the map. They use the same learning core but stay off until the learner starts one; started facts go into a separate Knowledge mode with its own Practice, and a switch ("Include knowledge in my Practice") mixes them into the normal Practice and can be turned back at any time. Ignoring knowledge never blocks a path and never counts against progress or Practice; knowledge practice keeps the streak alive at the lowest flame level only. One setting hides knowledge entirely.

## Learn lessons

- **Items first:** words and verb forms are introduced one at a time, Memrise style, with a picture where possible. **Each new item is introduced before it's asked** (Rafael, 13 Dec 2026): a short card with the word or phrase, its meaning, its audio, and a picture or an example sentence where there is one, and "Got it"; then the questions practise it. Never a question about something not yet shown (Lexicommons asked first, a guess among choices: for a beginner, and for children, that throws words in).
- **Then in sentences:** each new item soon appears in short sentences where everything else is known.
- **Grammar is discovered:** learners meet the forms in exercises first; the rule card follows after the first examples. Grammar has three depths: a plain-words rule card for everyone; a "More" view with terms, full tables and exceptions (default set by "Grammar: simple / detailed"); and a grammar section to look up every pattern met. Exercises always ask for forms; naming a grammar term only exists with detailed grammar on and counts little.
- **Lessons and sessions** (Rafael, 13 Dec 2026; lesson size 14 Dec 2026): a lesson is a topic chunk of a unit, 8–12 new items, small enough to finish in one or two days (research doc "Italian A1 – what it contains and how many units and lessons we need": once spacing is equal, set size barely changes memory, so a lesson is sized for overview and motivation), met in the lesson's order (a sentence never uses an item not met yet). **A session's length is its number of questions** (15, 25 or 40, the learner's size), and **how many new items it brings is decided by the app** from how the learner is doing: more when recent answers are mostly right and little is due, fewer when many answers are wrong or many earlier items are due, none when things go badly (the session is then review); what's due slows a learner who answers well, never stops them (down to one new item), so a learner who only takes lessons still moves on. A choice picked right counts as right. At most one new item for every four questions (3, 6 or 10), so each gets its first session's meetings (Rafael, 14 Dec 2026): its intro card (no question), a choice of 4 (reading), tiles from English (help for writing, counting nothing) and typing it into a gap (the first writing answer that counts), spread through the session rather than back to back (research: more retrievals in the first session help, each less than the one before; a help step first makes the first real recall likely to succeed; replaces three meetings and one new item for every three questions); a learner with no answers yet starts in the middle (about one new item for every five questions). Cards (a new item's introduction, an idea) are no questions: they never count, and the counter shows questions only. A missed question comes back "once more" in the place of a later review question, so a session stays at its size (Rafael, 14 Dec 2026); only when none is left does it grow by one, and the counter says so. The free questions go to the lesson's and the unit's earlier items, weakest first, so a session is never cut short and never takes items from the next lesson. The exact rule is tuned from measured sessions (milestone 6) and tested with simulated learners: strong learners speed up, struggling ones slow down, what's due never runs away, and every new item gets its meetings. Until it's built (phase 1, milestone 2, step 2), a session brings up to 7 new items in today's 15-question lesson. A new item is a new word, a phrase learned whole, a new pattern, or each new irregular form; regular forms come along with their pattern; sentences are what items are practised in, never items themselves.
- **Order inside a lesson:** items are written in an order where every session, wherever it starts, only uses items taught in it or before (checked automatically).
- **Mistakes in a session** come back before the session ends.
- **Recycling** (Rafael, 13 Dec 2026): each unit's sentences and story bring back older items on purpose; at least a third of a story's words come from earlier units, checked automatically.
- **Feedback that explains:** typical mistakes carry a short reason written with the content ("*la* → *il*: *caffè* is masculine"), not only the right answer.

## Items and verbs

Three kinds of items keep the number of reviews small while tracking everything that matters.

| Item | Example | Tracks |
| --- | --- | --- |
| Word | *parlare* | the word and its meaning |
| Pattern | present · -are verbs | applying a rule to any regular verb |
| Irregular paradigm | *essere* · present | forms that must be learned as they are |

- A regular form (*parliamo*) counts for its word and its pattern; an irregular form (*siamo*) for its word and its paradigm.
- **Nouns come with their article** (Rafael, 13 Dec 2026): a noun is one item together with its article (*il caffè*, *la pizza*, *l'amico*), so its gender comes along; choosing the article and making adjectives agree (*il caffè caldo*, *la pizza calda*) are pattern items with their own rule cards, practised across many nouns. The same idea applies wherever a language marks gender or class on the article.
- The conjugation sheet trains a pattern (with mixed regular verbs) or an irregular paradigm.
- **Every answer stores full detail** (verb, person, tense, form), so tracking can later switch to one item per form by recalculation, without losing progress.
- Weak persons (e.g. voi forms) are kept as statistics, not tiers, and can drive focused Practice.
- **Exercise difficulty follows the tier of the memory being trained** (Rafael, 14 Dec 2026), the same in Learn and Practice:

  | Memory | Bronze–Silver | Gold | Platinum and up |
  | --- | --- | --- | --- |
  | Reading | a choice of 4: the right drawing where the word has one, else its meaning | build the English from tiles | what it means in a new sentence |
  | Listening | hear the word, choose its drawing (where it has one), else pick what was heard | put what was heard in order | write what you hear |
  | Writing | type the gap (one word, the rest of the sentence given) | type the word from its English | type the whole sentence |
  | Speaking | say the word | say it in a short phrase | say the whole sentence |

  - A whole sentence is asked only when every word in it is at least Gold in that memory; otherwise the step below. A sentence tests all its words at once, and a miss should come from the word being trained, not from a weaker neighbour.
  - **Picture question** (Rafael, 15 Dec 2026): a word with a drawing is asked on reading's first rung by choosing its drawing from 4, instead of its English meaning; with fewer than 4 drawings to show, in words. It counts for reading like any choice of 4, and links the word to its meaning without English (the children in Ulgii may not read English well). It never replaces the rungs above. Listening's first rung has the same version (Rafael, 15 Dec 2026): the word is heard and its drawing chosen from 4, counting for listening; it gives hearing an easy start, which before could only begin with whole sentences.
  - **Choose the games** (Lexicommons' setting to turn single exercise types on or off) is parked (Rafael, 15 Dec 2026): exercises follow the tiers, and a game turned off would block a memory's ladder; the app should be clean and simple at the start. It may come back later in a similar form. Learners steer through the four memories (each can be switched off) and a "no sound right now" choice for one session.
  - **Word-for-word English** (Rafael, 15 Dec 2026, kept from Lexicommons): building a sentence's English from tiles, its literal word-for-word English counts as right too wherever the content marks it acceptable English, and its words are among the tiles. Fair (a learner who understood exactly isn't marked wrong) and it shows how the language is built. Content for every language marks which literal lines are acceptable (the content review checklist includes it).
  - **Grammar ideas** (Rafael, 15 Dec 2026, option A): an idea (a pattern: an ending, a case, a suffix) is a thing to learn like a word, with its own memories and tiers. A lesson that teaches one meets it like a new word: a sentence that shows it, then its card, then questions on sentences with it, inside the normal session (no fixed run of ten: same-day repeats add almost nothing). Then it comes back when due. Its exercises are always sentences. When an answer counts for it: Practice and timing, Patterns.
  - **A unit's full lesson** (Lexicommons: about 25 harder questions across the unit at its end) is parked for now (Rafael, 15 Dec 2026), but he finds the idea better than the current end of a unit: the unit design (unit test, story, speed round, speaking task) is still work in progress and a bit sloppy, and is to be redesigned; the full lesson is a candidate for that redesign.
  - **Topic packs** (Lexicommons: a topic's words studied on their own, outside the path) are parked (Rafael, 15 Dec 2026): one clear path keeps the start simple.
  - **Jumping ahead** (Lexicommons: opening any later lesson, skipped ones marked known or left open) is parked (Rafael, 15 Dec 2026). Learners get past what they know by placement at the start and by testing out of a unit, which keep the tiers honest.
  - Before a writing or speaking memory has been answered once, its help version comes first (tiles from English; repeat after the recording): it teaches and counts for nothing.
  - **Enough content for every word** (Rafael, 15 Dec 2026): each word has at least 3 sentences that use it, at least 1 short phrase, and a drawing where it can be drawn, so every rung of the ladder can be asked and no sentence is learned by heart. Checked automatically: a pack that misses it can't go live, and the check lists which words lack what. The simulation and the measuring count how often a word got an easier exercise than its tier asks for (a fallback), since a tier climbed on easier exercises is no longer true.
  - An exercise this item can't have (no sentence, no picture) gives way to the next easier one in the same row, never a harder one. The retry after a mistake is one step easier.
  - (Replaces "recognition while new, recall with help in the middle, recall from memory at the top"; Sapphire for whole sentences was weighed and dropped: in a 40-day simulation 4 of 82 words reached it, so almost no sentence would be written in the first month.)
- **What fills a session** (Rafael, 14 Dec 2026), in Learn and Practice alike, in this order: (1) this session's mistakes, once more, one step easier; (2) due memories, the lowest recall chance first, nothing drawn at random; (3) in a lesson, its new things, as many as the session-size rule allows; (4) room left: in a lesson, the lesson's and the unit's newest items; in Practice, memories that can climb a tier today. Each memory comes at most once a day, apart from a retry and a new item's first meetings (a second right answer the same day adds nothing to the scheduler). **Due words and their memories** (Rafael, 15 Dec 2026; to be tried in the simulation): each due word gets one question first, for its most urgent due memory; with room left, its other due memories come next, spread through the session, before anything that isn't due; only then items that aren't due. For how many new things a lesson brings, what's due counts by words (a word with at least one due memory), not by memories: four due dates per word made the old count read a normal day as a backlog, so every lesson brought one new thing (measured, 15 Dec 2026). **A lesson also reviews due memories from earlier units**, up to about a third of its questions, most urgent first, so a learner who only takes lessons still keeps what came before; with more due than that, the session-size rule brings fewer new things. (Replaces Practice's weighted random draw and the lesson's fixed loop, both from Lexicommons. Weighed: lessons reviewing only their own unit, dropped because due words from finished units were then reviewed only by learners who open Practice.)
- **What counts as known** (Rafael, 14 Dec 2026): a word may appear in a sentence for reading or listening once its reading memory has had a right answer and is Silver or higher; a whole sentence is written or spoken only when every word is at least Gold in that memory (above); the "words you know" count holds the words whose tier (the lowest memory trained) is Silver or higher, so the count and the badges always agree. (Replaces Lexicommons' "known": one right answer in any memory, recall at least 80% for a day.)

## Exercises

The full Lexicommons set (18 games) plus new exercise families. Each exercise has a difficulty; the planner picks it to fit the item's tier. Mastery is the item's memory strength, fed by every exercise according to its difficulty.

- **Building forms:** conjugation exercises and the ending builder as one family (stem + endings, slots per language). Variants from tapping tiles into a sheet to typing a full sheet or a stacked word.
- **Transform it:** change one thing in a sentence (past, plural, negative, formal, other person); later several at once at high tiers.
- **Find the mistake:** easy = exactly 1 error; medium = 1 or 2, number given; hard = 0, 1 or 2, number not given ("no mistake" about 1 in 4). Two errors always touch different words.
- **Prepositions and cases:** pick or type the preposition or case form; counts for a pattern item.
- **Challenge at the end (idea):** after a strong session, the last 1–2 exercises are a step harder.
- **Listening:** sound pairs (one word, two near-identical options) and "tap the bubble you hear". Sound pairs start as a plain exercise counting for the words' hearing memory; full answer detail is kept, so they can become trackable items later.
- **Dictation:** hear a sentence, type it. Low = some words given; middle = whole sentence with slow replay and word count; high = whole sentence, normal replay only. Checked word by word.
- **Word tiles** (Rafael, 14 Dec 2026): a bank holds about half the answer's length again in extra words, 3 to 6; tiles show the sentence's first word in small letters unless it's a name (a capital would give the first tile away), and every full sentence is shown with its capital.
- **Subject said or left out:** typed or said from the English, a subject pronoun before its verb is right too, also after a short lead-in ending in a comma (*Piacere mio, io sono Marco.*).
- **Typing slips:** a small slip (accent, one letter) is "almost": second try, and right then counts as a small step. A slip that makes another real form (*parla* for *parli*) is wrong.
- **Script and phonetics, for every language:** letters, sounds and reading rules. A short first-letters lesson (6–8 letters), then 1–2 new letters per lesson as words need them; the second script as an optional helper; a full script course on the side. Kazakh gets Latin/Cyrillic switching.
- **Short stories:** every word tappable (meaning, sound, add to words), read-aloud with highlighting, 2–3 comprehension questions. One story or dialogue at the end of each unit (the input strand, see Four kinds of practice), plus a reading section where stories unlock at 95% known words, every unknown word tappable (research: 95–98% known words are needed to understand a text; Rafael, 13 Dec 2026). A unit's story may carry a few new words (up to about 5%), always tappable and never tested, so early stories don't turn stilted. Reading is exposure; only the questions count.
- **Podcasts and songs:** both planned as formats, starting with openly licensed material (licence and credit kept), own content later.
- **Dialogues:** scripted dialogues for everyone; conversation with the learner's own AI as an option for those who have one. No paid AI for now.
- **Output (speaking and writing), three levels, all working offline.** Core rule: only grade what can be checked reliably; never mark a right answer wrong.
  - **Closed:** e.g. translate a sentence. Main answers listed in the pack, usual variants generated (dropped subject, free word order, gender). "My answer should be accepted" reports feed the pack after review. Counts fully.
  - **Guided:** free within a frame, e.g. *Mi chiamo [name] e abito a [city].* Slots accept categories; required forms are checked with grammar data; feedback per part; parts the app can't check are shown as "couldn't check", never as wrong. Counts per checked part.
  - **Free:** e.g. describe your weekend. Offline: a model answer and a checklist, self-rated (counts little). With a teacher (groups) or the learner's own AI: real feedback.
  - **Every output task states what it must contain** (e.g. greet, say your name, ask theirs) and accepts any correct way of doing it (Rafael, 13 Dec 2026). A speaking check proves only that the answer was understandable and matched, never that it was well pronounced: recognizers can't judge pronunciation.
  - Exercises: answer the question, describe the picture, guided writing, shadowing. **Every unit ends with one output task** (the output strand). Speaking follows the same levels; offline and for Kazakh it is "say it, compare with the model, rate yourself".
- **The app learns from use:** anonymous answers from online learners reveal missing correct variants and common mistakes (which get their own feedback); answers graded by learners' own AI (with consent) become candidate model answers. Nothing goes live without a human check in the editor; improvements then reach every learner, offline ones included.

## Practice and timing

Timing is adaptive (FSRS), shown as tiers. Every item has four memories (Rafael, 14 Dec 2026): reading, listening, speaking and writing, whatever mode reviews it. Speaking and writing are kept apart because writing also tests spelling and speaking does not; a learner may switch speaking off (and it is off for a language without a tested speech recognizer, such as Kazakh for now), and then it neither counts towards the tier nor is ever due. Repeating after a recording (pronunciation) is recorded but is no memory: a recognizer can't judge pronunciation. (Replaces three memories with typing counting as saying.) The planner picks the exercise for the weakest skill that is due. The tier shown is the lowest of the skills the learner trains. A memory counts towards the tier only once it has been tested at least once (Rafael, 15 Dec 2026): a memory that is on but never tested (no microphone, no recognizer, "can't speak now" every time, or switched on later) doesn't hold the tier down; once tested, it counts, so a weak memory still shows. Idea (Rafael, 15 Dec 2026, for the mockup round): each word's four memories are visible somewhere (the word card), and a memory that falls behind, such as speaking tried once and never again, is suggested for training (for example as a Practice path focus).

- **The sweet spot** (Rafael, 15 Dec 2026): the algorithm tests and lifts known words in a way that builds real ability, and brings new things in at the right amount for each learner, so that learning new things and repeating are in balance: tiers are true (they show what the learner can do), tiers move (the system doesn't hold them down or slow progress too much), and progress keeps its pace. Every learning rule is checked against these targets, first with simulated learners, then with measured data (first guesses, to be tuned):

  | Target | Sweet spot |
  | --- | --- |
  | Right answers in a session | about 80–90% |
  | New things in a lesson | never below about a quarter of it, even with a backlog |
  | Questions on words already safe (recall above about 97%) | as few as possible |
  | Tier climb | a word answered right on its days reaches Gold within about 1–2 weeks, Platinum within about a month |
  | Tiers stay true | a word at Gold is still answered right about 90% of the time when it's due |

- **FSRS** tracks per item: stability (how long it would be remembered now), difficulty (how hard it is for this learner) and recall chance. An item is due when its recall chance falls to the target, 90%.
- **The learner's day** (for lapses, an idea's days and the like) is their own, turning at 4 am where they answered, as the streak's; each answer keeps its day, so the same answers count the same in any time zone (Rafael, 10 Dec 2026).
- **Tiers** are stability ranges: FSRS stability, the days until recall drops to 90%. Boundaries (Rafael, 10 Dec 2026), growing about ×3 per tier: 1 under 1 day, 2 1–3 days, 3 3–7 days, 4 1–3 weeks, 5 3–8 weeks, 6 2–6 months, 7 6–12 months, 8 over a year. FSRS grows stability less at high tiers, so one review doesn't always climb one tier; the app never promises it, and "can climb" is calculated per item (an item due today whose right answer from memory would lift it into the next tier). Checked with real data from anonymous measuring and adjusted if needed. **Their look** (Rafael, 10 Dec 2026): metals and gems, each in its own colour: 1 Bronze, 2 Silver, 3 Gold, 4 Platinum, 5 Sapphire, 6 Emerald, 7 Ruby, 8 Diamond. Shown as a numbered badge whose frame gains a corner per tier (a triangle for tier 1 up to a ten-cornered frame for tier 8), with sparkles added from tier 5 (one to four), so a tier never rests on colour alone. Final drawings come with the new corporate design.
- **Answer rules in a real review** (Rafael, 14 Dec 2026): each memory counts only the exercises that really test it, so its stability is always predicted from the same kind of test and a badge shows what the learner can do.
  - **Reading:** what tests understanding of the written language: choices with at least 4 options, building the English from tiles, what a word means in a sentence. **Listening:** what tests understanding of the spoken language: picking or ordering what was heard, typing a heard gap or sentence. **Writing:** only typing from memory (a gap, a word, a sentence). **Speaking:** only speaking from memory.
  - A right answer that counts is a full review ("good"). There is no smaller credit: FSRS reads "hard" as "remembered with effort" and raises the item's difficulty for good (measured: two "hard" answers then two "good" ones leave it remembered 23 days, against 163 after four "good").
  - Exercises with the answer in front of the learner for writing or speaking (tiles from English, choosing the Italian word) teach and practise but move no memory; a mistake in them is shown and corrected, not recorded as a lapse.
  - Hint used or the full answer shown: not from memory, so the memory isn't credited; shown the full answer counts as not known.
  - **Speaking the recognizer didn't understand** (Rafael, 15 Dec 2026; built when speaking is in wider use, e.g. after the speech test on real phones): not understood, the learner tries once more; not understood again, it counts as "couldn't check" and moves nothing, and the right answer is shown and played; understood but different (e.g. *cornetti* for *cornetto*) is a miss, as with typing.
  - Wrong: FSRS lowers the stability; the tier follows.
  - Producing it right (writing or speaking) counts for reading it too, and spoken, for hearing it; a reading miss counts against writing and speaking (Lexicommons' carry-over, kept: producing a word shows you recognise it).
  - A choice records how many options it had; one of fewer than 4 counts nothing. A word stops being new once a question has asked it, help included, so a lesson moves on even when its first questions are help.
  - (Replaces recognition counting for writing and speaking, and "hard" for help, both from Lexicommons.)
- **The tier system is explained to learners** with one short card at their first Practice ("Your words collect metals and gems: the longer you'd remember a word, the rarer it gets, Bronze today, Diamond after a year"), and tapping any badge anywhere opens the ladder of all 8 with their time spans (Rafael, 10 Dec 2026). No tour.
- **Patterns and irregular paradigms** (grammar ideas) count like words (Rafael, 15 Dec 2026): a sentence answer counts for an idea only when the question really tests it (e.g. *Io parl__* typed *parlo* tests "present, io"; choosing the meaning of a sentence that contains *parlo* doesn't), and then as good or again, nothing in between. The content marks which question tests which idea. (Replaces Lexicommons' pooled answers: 85% right = good, 70% = hard, below = again.)
- **Wrong choices** in recognition exercises come only from learned material or the current lesson, never from later material, and never words with heavy meanings.

## Placement, breaks and difficult items

- **Placement and test-out:** a placement test at the start, plus a short test-out for any unit at any time. On the Learn map, placement marks a set of units as known, not a point on a line.
- **A test-out is a real test** (Rafael, 13 Dec 2026): mostly recall (type, say, translate, answer; recognition only for listening, with enough options so guessing doesn't pay); a fair sample of the unit's items (about a quarter, at least 15 questions) across reading, listening and speaking; adaptive (harder after right answers, easier after wrong ones, stopping once the result is clear); a pass at about 85% right without hints, the same bar as the can-do check, so passing earns the can-do. Passed items start with a medium memory and come back soon in Practice, so luck doesn't survive a week; a partial result marks what is known and starts the unit where the gaps begin. Anonymous measuring checks whether learners who tested out keep their items, and the bar is raised if not.
- **After a break:** today's share comes first ("Today: 45"), with the full pile visible below it ("300 in total, spread over 7 days") and always doable.
- **Difficult items:** detected in two steps, first quiet help (shown next to the word it is confused with, a memory hook), then the "Difficult words" drill. Never paused or hidden. Thresholds start at about 3 and 5 misses on different days and are tuned with real data.

## Audio, typing and offline

- **Course audio as stored files** (every lesson word and sentence), synthetic voices first, open recordings where licences allow; the phone's voice only as a fallback.
- **Speaking exercises** for Italian from the start; for Kazakh only once a recognizer is tested.
- **Kazakh typing:** a row with the special letters (ә ғ қ ң ө ұ ү һ і) above the keyboard; a close letter counts as "almost" unless it makes another real word. The app suggests installing the Kazakh keyboard once.
- **Offline is a requirement:** learning works fully without internet; sign-up, groups, leaderboards, AI and new downloads need a connection. Audio is kept per unit to save space.

## The first 5 minutes

1. Pick a language (interface language from the phone).
2. "New to it, or know some?" New: straight into lesson 1. Know some: short placement test.
3. The Learn map appears, zoomed in on the start city; the first lesson starts from there right away, without an account: 5 new words with pictures, sound and the eagle reacting.
4. First success: "You learned 5 words!", the flame lights up, the start dot fills in and the next places open on the map.
5. Then the account: "Save your progress" with nickname or email and password.
6. One small choice: daily goal level and an optional reminder time.

No settings tour; defaults stay until changed. The first lesson is the most polished part of the app. Exceptions: during the hidden test phase, sign-up with an invite code comes first; children's accounts are created by an adult.

## Concept budget

Everything is built, but learners meet one system at a time, when it starts to matter. How things are shown, hidden and introduced is decided in the design phase.

| When | What appears |
| --- | --- |
| Day 1 | the Learn map (zoomed in on the start), a lesson, first words, the streak flame |
| First Practice | tiers |
| Day 3–7 | flame levels, Practice paths |
| Week 2 | daily quests, coins, avatar |
| First unit done | unit tiers, the unit test as Refresh, grammar map |
| Week 3+ | friends, leagues |

- Each new system gets a short introduction the first time (one screen, ideally with the mascot).
- "Show me everything" in settings lets experienced learners skip ahead.
- The four memories are never explained to normal learners; they see one tier, details live under "More".

## Motivation

Full gamification in the long term, designed fresh (not copied from the old app) and built in steps after the learning core works.

- **What is rewarded:** a mix of consistency, real learning progress and effort; effort counts less per session above the daily goal, so nothing can be farmed.
- **Streak with four daily levels:** any level keeps the streak alive (knowledge practice alone reaches the lowest level only); the flame takes the colour of the level reached, so doing more is visible without making the streak hard to keep. Colours to be decided.
- **Learning milestones** on top (e.g. words at high tiers, patterns mastered, units finished).
- **Reminders:** push notifications at a time the learner chooses (optional).
- **Game feel is very important:** sounds, animations and reactions on every answer and milestone.
- **Daily quests:** small changing tasks each day.
- **Streak protection:** can be bought with coins earned in the app (coins are never sold for money).
- **Friends:** follow friends, friend streaks.
- **Units keep going through their tiers:** after the last unit, learners keep units climbing towards Diamond with Practice and refresh faded ones with the unit test (unit levels, Legendary and the glow were replaced by unit tiers, 13 Dec 2026).

## Me page

- **My space:** avatar, level, coins, today's flame.
- **Achievements:** a showcase of awards and milestones; locked ones as outlines with a hint.
- **Statistics, two layers:** nice (word pile, everyday coverage, activity calendar in flame colours, growth, can-do list) and useful, one tap deeper (three skills, weak spots with "drill this", grammar map, memory health, forecast).
- **Idea for later:** the avatar's space as a room (a yurt or a flat) where awards appear as objects and coins buy decorations.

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
| 1. Core (MVP) | Learning works | Learn/Practice, the Learn map (network of units drawn from the course data, each unit with its own path: lessons, story, speaking, speed round, can-do check; zoom like a map app), test-out, four memories, tiers, session sizes, Practice paths, nickname/email login, offline, sounds and reactions, first-5-minutes flow, anonymous measuring | Everything listed is built and Rafael uses it daily while the next phases are built (Rafael, 14 Dec 2026: testers come later, before the release) |
| 2. Italian | First real course (test language) | the rest of the A1 curriculum (units with their full paths) and optional units, the Knowledge mode with the first knowledge stops, editor and import, building forms, transform, find the mistake | A tester finishes A1 |
| 3. Motivation | Retention | Streak flames, quests, achievements, Me page, notifications, avatar, coins, concept budget | Testers return more often (measured) |
| 4. Kazakh | Main language | Script course and switch, ending builder, letter row, audio, Ulgii variants, Kazakh A1 checked by the ABH team | First Kazakh learners from ABH |
| 5. Groups and children | Ulgii and classes | Groups, leaders, assignments, class lists, shared devices, children's mode, privacy check | A first class uses it |
| 6. Depth | Rich app | Stories, dialogues, podcasts, reference, own lists, friends, leagues, culture, community recordings, English for Kazakh speakers | — |

Kazakh comes after Motivation (Rafael, 14 Dec 2026): the app is fixed and built first, so Kazakh lands on a finished product, still before the groups and children that need its content. Italian comes first as the test language: problems in the core show up faster in a well-known language, before Kazakh content that needs native-speaker checks is built on top.

## Open questions

- [x] The end of a lesson (Rafael, 14 Dec 2026): a separate summary page (canvas, "End of a lesson · A") with a touch of C: a "Bravo!" heading with sparkles and the climbed badges shining briefly; it shows the lesson's progress (x of y met), the words met today (at Bronze) and the words that climbed a tier, never tallies.
- [x] Exact tier boundaries (Rafael, 10 Dec 2026: about ×3 per tier, see Practice and timing).
- [x] Tier colours and symbols (Rafael, 10 Dec 2026: metals and gems with numbered badges, see Practice and timing; 14 Dec 2026: look B, metals as coins (plain, beaded, sunburst, hex) and gems as cut stones (oval, emerald, trillion, brilliant), each with its number; canvas row "14 Dec · tiers that look like treasure").
- [x] How the tier system is explained in the app (Rafael, 10 Dec 2026: one card at the first Practice, the ladder one tap away).
- [x] A better name for Repeat: **Practice** (Rafael, 10 Dec 2026).
- [ ] The Learn map: one map per level (A1, A2 …) or one map for all; how the placement test works on a network. To be decided with mockups.
- [ ] Which areas each course's map shows (for Kazakh: Kazakhstan, Bayan-Ulgii, other regions where Kazakh is spoken), decided with the ABH team.
- [ ] Design of the Practice path, the end of a lesson and the streak colours, in the mockup phase.

# Italian A1 to B1: progress

## Report for Rafael (night of 14 December 2026)

**Finished**

- **A2 is written in full:** 14 units, 56 lessons, 564 new items, 1,125 sentences, 14 stories, 14 speaking tasks. Emma comes back to Italy: from Nonna Rosa's childhood in Palermo to a
  job in Trieste, and to Lugano, which gets its first unit.
- **The research** on what A1, A2 and B1 ask for, with sources, and **the audit of A1**.
- **The plan for B1:** 14 units, 56 lessons, with the grammar and the word list of each lesson.

**Not finished: B1 has no sentences, stories or tasks yet.** I stopped after A2. A level at this standard takes a whole session to write and review, and a half-written B1 would have been worth less than a checked
A2. The tools now do much of the work, so B1 should go faster.

**How A2 was checked**

- The app's own checks find nothing wrong. Nothing in the app, `packs/` or `library/` was touched, and nothing was deployed.
- Seven independent AI reviews in three rounds. They found 233 things that had to be changed, mostly in the wrong answers offered, rarely in the Italian. All are fixed.
- The very last fixes were checked by script, not read again by a reviewer. No native speaker has read A2.

**What A1 needs:** it covers its goals, but 480 of its 865 words can't be asked in a gap yet, and almost none has four choices. So the new exercise ladder can't work on A1 until that is
added (`a1-changes.md`).

**What you must decide** (details under Questions): 1. which comes first, completing A1's exercises or writing B1; 2. whether A2 stays this lean or gets optional units with more words; 3. whether
phrases may be asked in a gap, and whether the app shows four choices instead of three.

## Where the work stands

| Step | State | Files |
| --- | --- | --- |
| 1 Research | done, audited | `research.md`, `audits/1-research.md` |
| 2 A1 audit | done, audited | `a1-changes.md`, `audits/2-a1.md` |
| 3 Plan | done, audited | `courses/it.json`, `plan.md`, `source/it-b1/plan.txt`, `audits/3-plan.md` |
| 4 A2 | done, audited in three rounds | `packs/it-a2.json`, `extras/it-a2.json`, `source/it-a2/`, `audits/4-a2.md` |
| 4 B1 | **not started**, planned only | `source/it-b1/plan.txt` |
| 5 Checks | run on A1, A2 and the B1 plan: no problems | `tools/check.mjs` |

Branch `content/italian-a1-b1`; everything in `content-drafts/italian/`.

## Next, for a new chat

1. Read `source/README.md` (how a unit is written), `plan.md`, `audits/4-a2.md` (which mistakes to avoid).
2. Make `source/it-b1/pack.json` after `source/it-a2/pack.json`: names, patterns, `gates` (the unit each tense opens in). B1 opens with every A2 tense; `subjunctive` opens in *spero-che*. The
   pluperfect isn't a tense of its own for the tool: *era* + participle passes from the start, so watch its order by hand.
3. Write one file per unit, build with `node content-drafts/italian/tools/build.mjs it-b1`, check, then have it reviewed by agents that haven't seen the writing, as A2 was.
   `tools/review-text.py` makes their text. Expect two to three rounds.
4. `build.mjs it-b1` puts the units into the course plan itself; `plan-b1.mjs` is then no longer needed.

## Decisions taken alone

| Decision | Reason |
| --- | --- |
| A2 and B1 have 14 units of four lessons, not 20 of five | A1 already holds about half of what courses put in A2. With four lessons a unit has about 40 items, the strategy's lower end |
| Each unit needs the one before | A story may only use words from units it builds on; forks cost words, and Rafael hasn't chosen them |
| The future and the polite conditional are in A2 | Two university courses teach them there, the certifying bodies don't ask for them; they come late in the level |
| The *congiuntivo* is B1, common verbs only; no *passato remoto*, *futuro anteriore*, second conditional | Most sources place them higher; `research.md` |
| Grammar points are named (`concept`) and count as one new item | The strategy counts a pattern as an item. A1 left the field empty |
| New patterns stand in the pack itself (`it-a2.futuro` and so on) | The app's list of Italian grammar ends with A1, and the pack format allows its own |
| Irregular forms of a known verb are new items (*ero, farò, potrei*), regular ones not | Strategy, Items and verbs; as in A1 |
| Wrong answers are made by rules where the writer gave none | The reviews of A1 and A2 show that wrong answers written by hand are often right Italian. A rule is wrong for a reason that holds |
| Picture ideas, wrong choices by meaning and sentences per exercise are in a side file | The format has no field for them |
| The written source stays in the folder beside the pack | A later chat can change a sentence and build again |
| Reviews by AI agents only | Rulebook, Content publishing |

## Format gaps

What the exercise ladder needs and the pack format or the app doesn't have yet. Until then it is in `extras/it-a2.json`.

| Gap | What happens today | In the side file |
| --- | --- | --- |
| A gap on a phrase (*per fortuna*, *ci vuole*) | Phrase words carry no dictionary form; the app asks no gap there | `phraseGap`: sentences to use |
| Wrong choices by meaning, per word | The app picks them itself | `choices`: three, same kind of word, met by then |
| A picture idea | `picture` takes the id of a finished drawing only | `picture`: what to draw (168 items) |
| Which sentences suit whole-sentence writing and speaking | No mark; the app would have to work it out | `whole`: those of 3 to 9 words |
| Two new forms of one verb as two items | *ero* and *farò* share their key with *sono* and *faccio*, so the app keeps one memory for all | not solvable there |
| More than one grammar point in a lesson | `concept` takes one | — |
| More than 12 ways for a part of a speaking task | Feminine and masculine, singular and plural each take a place, so good answers are missed | — |

In the app, seen on the way (nothing changed):

- A gap shows three choices, the right one and the first two it can keep (`fillChoices` in `new-words.js`); the strategy asks for four.
- A speaking task doesn't recognise a listed word behind an article: *l'estate* isn't *estate*, *l'attore* isn't *attore* (`partsSaid` in `stop-rules.js`).
- A word's page puts its article before the dictionary form. Where A1 teaches a plural only, that can read *i grado*. A2 avoids it.

## Questions for Rafael

1. **Order of work:** A1's missing exercises or B1 first? My advice: A1, because you learn on it now and the ladder needs it.
2. **Size of A2:** with A2 a learner knows about 1,270 words and 210 phrases. French learners at A2 know about 1,650 of the commonest words. All goals are covered; more words would fit in optional units.
   Wanted?
3. **Gaps on phrases, four choices, articles in speaking tasks:** may the app be changed for these three? They touch the learning rules or what learners see.
4. **Forks on the map** for A2, as planned for A1 from Milano on? Only `needs` would change, but each fork has to be checked for words.
5. **Jobs in B1 unit 8:** keep it for everyone, or make the part about contracts optional because of children?
6. **Story *In piazza*** (A1): still to be rewritten, as you wanted. Not done here.

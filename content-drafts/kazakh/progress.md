# Kazakh A1 to B1: progress

## Report for Rafael (night of 14 to 15 December 2026)

**What is finished.** The whole Kazakh course from A1 to B1 is written as a draft: 42 units with 198 lessons, 2,024 words and phrases, about 4,060 sentences with English,
42 short stories and 44 speaking tasks. The script is taught letter by letter from the first lesson. It starts in Almaty, travels through the Altai and reaches Ulgii at the end of A1.
Nothing is in the app: everything lies in `content-drafts/kazakh/` on the branch `content/kazakh-a1-b1`.

**How it was checked.**
- The app's own checks for courses run on all three levels and find no problem: every lesson has 8 to 12 new things, every new thing has its own sentence, and no sentence uses a word before it is taught.
- A separate word analyser for Kazakh (apertium) checked the word forms; the few it doesn’t know were looked at one by one.
- Reviewers that had not seen the writing (separate AI sessions) read every level at least twice: A1 three times, A2 three times, B1 twice. Their reports, with what was fixed, are in `audits/`.
- **No person who speaks Kazakh has read it.** Everything above is AI and software.

**What remains.**
- A native speaker should look at the places the reviewers marked (list below). They are mostly about what people in Ulgii really say.
- The app can't yet hold some of the content: the letters per lesson, the Ulgii variants, the notes on typical mistakes. They are in `extras/` and wait for a decision on the format.
- There is no sound yet.

**What you must decide** (details under "Questions for Rafael"):
1. How places in Bayan-Ulgii are spelt and which places go on the map.
2. Whether the course stays one line or opens into a network with side paths.
3. Whether a unit keeps five lessons or goes down to three or four, as the strategy says.
4. Who from Ulgii could read the marked places.

## Where everything is

| File or folder | Holds |
| --- | --- |
| `research.md` | What official and published sources say about Kazakh levels, words, grammar, Ulgii usage, with sources |
| `plan.md` | Every unit: can-do, scene, lessons, grammar, words |
| `courses/kk.json` | The course plan in the app's format |
| `places/kk.json` | The places, as a proposal |
| `packs/` | The three packs, built from `source/` |
| `extras/` | What the pack format can't hold yet |
| `source/` | The text as it is written: **change things here**, then build |
| `tools/` | The build, the checks, and their short manual (`tools/README.md`) |
| `audits/` | The reviewers' brief and every report |

## Done

| Step | State |
| --- | --- |
| 1 Research | done, audited |
| 2 Plan, course file, places | done, audited |
| 3 A1 | written, three audit rounds |
| 3 A2 | written, three audit rounds |
| 3 B1 | written, two audit rounds |
| 4 Checks | `tools/check.mjs`: no problems on the three packs and the course |

## Audits

| Report | What was read | Found (must fix) | Result |
| --- | --- | --- | --- |
| `1-research`, `2-plan` | research, plan, places | see reports | fixed |
| `3-a1-r1`, `4-a1-r2`, `5-a1-r3` | all of A1, three times | last round: 24 | all fixed |
| `6-a2-r1`, `7-a2-r2`, `10-a2-r3` | all of A2, three times | 76, 26, 20 | all fixed |
| `8-b1-r1`, `9-b1-r2` | all of B1, twice | 101, 21 | all fixed |
| `11-final` | the lines changed last, the tasks, this file | see report | see report |

In the last round of each level the reviewers found one or two taught points to correct in B1, none in A1 and A2; the rest were answer lists, gap choices and literal lines.

## Next

1. Rafael's answers to the questions below.
2. A native speaker for the marked places.
3. The format gaps, proposed and decided with the app's phase 1 and 4 work; then `extras/` moves into the packs.
4. When Kazakh's phase begins: move the packs into `packs/`, add them to `library/ours.json`, run the full test suite, and draw the map. None of that was done tonight, and the repo's full test suite was not run, because nothing outside this folder changed.

## Decisions taken alone

| Decision | Why |
| --- | --- |
| The content is written in plain text files (`source/`) and a script builds the packs | Literal lines, gaps and ideas are worked out the same way for every sentence, and a correction is one line. It ends when the course moves into the app; then the pack is the one source. |
| Size: about 600, 1,250 and 2,000 words in total after A1, A2, B1 | The official Kazakh word lists count 690, 1,270 and 2,040. |
| One line of units, each needing the one before | Every sentence then only uses words already taught. A network needs your decision. |
| Four or five lessons a unit | Same as the Italian course. |
| Invented people: Anna from London, Asan and Asel, their grandfather Saken, Apa, the student Tom, the neighbour Dana | Stories can go on from unit to unit. Nobody real is meant. |
| Сен first (lesson 1, between friends), сіз in lesson 3, the plurals in A2 | Friends' talk is shortest to begin with; the politeness note comes early. English says "(polite)" where nothing else shows it. |
| Comparison and "if" come in A2 | A1 was already full; the official lists do it in a similar order. |
| Ulgii words are notes and accepted answers, never the taught form | As the task says. Few are included, because few could be confirmed from sources. |
| Nothing but Cyrillic in the Kazakh, one script per field | Keeps the later change to Latin letters possible; the check tries the conversion on every field. |
| Wrong versions and gap choices are mostly misspellings made by the build | A wrong choice that is right Kazakh would mark a learner wrong. Misspellings of the endings can't be right. |
| Words the analyser doesn't know are checked through a word that bends the same way | Listed at the top of `tools/build.py`. |
| The eagle unit shows the bird, its training and the festival, no killing; kokpar is explained without detail | Suitable for all ages. |
| Family history, borders, emigration and languages are told as everyday life | No politics in a course for everyone. |

## Format gaps

The pack format was not changed. These things have no place in it yet:

| Gap | Where it is now | What would help |
| --- | --- | --- |
| **Speaking tasks know only listed words.** A right answer with another ending or another word is refused. Kazakh words have dozens of endings, so this is the biggest gap; the lists were tested with the reviewers' own answers and widened, but can never be complete | `accept` in the packs, at most 12 ways a part, each way holding several words | Let a part accept a word with any ending, or a grammar pattern |
| Letters taught per lesson | `extras/script-a1.json` | A lesson kind or field for letters |
| Ulgii variants with an accepted answer | `extras/ulgii-*.json` | A field "also said" with a region |
| Kind of word, notes on use | `extras/details-*.json` | Fields on the word |
| Typical mistakes with their reason | `extras/details-*.json` | A field on the idea or the sentence |
| A dash can't stand as its own piece | written right after the word before it, the proper text in `extras/dashes-*.json` | Allow punctuation between words |
| Names with a capital as words to learn | written as they are | Allow a capital in a headword |
| The gap game makes its own choices and may replace the written ones | – | Use the written choices when there are some |
| Tasks exist only as "speaking" | they also work in writing | A kind "writing" for forms, messages and letters |

## Questions for Rafael

1. **Map and places.** Which areas and places should the Kazakh map show? `places/kk.json` proposes 28. How does ABH spell Өлгий or Өлгей, Сағсай or Сақсай, Цэнгэл?
2. **Network.** Should some units become side paths a learner may skip? The check then names every sentence that needs a word from a skipped unit.
3. **Lessons per unit.** Five as in Italian, or three or four as in the strategy?
4. **Қымыз** (fermented mare's milk, slightly alcoholic) appears as an everyday summer drink. Fine for a course children may use later?
5. **Сен or сіз to parents** and older brothers and sisters in Ulgii: what do the families you know say?
6. **Who in Ulgii** could read the marked places, perhaps an hour per level?

## For a native speaker

Each report in `audits/` ends with the places where one matters most, with file and line. The most important:

- **Ulgii usage:** apa, әже, тәте and көке at home; the words of the eagle hunters and the local name of the festival (бүркіт тойы); Mongolian loans heard today; office words (әкімдік, төлқұжат).
- **Customs:** who cuts the cord at тұсаукесер, the fortieth day, бата, putting up the yurt and where its kitchen side is, who led the caravan.
- **Delicate words:** asking for someone's ру, қандас for Kazakhs abroad.
- **Everyday choices:** қай күн or қандай күн, мамырдың бірі or бірінші мамыр, ақырын or баяу, тәтті for food that isn't sweet, актёр or актер.

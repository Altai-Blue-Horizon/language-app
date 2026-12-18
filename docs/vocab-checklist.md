# The Vocabulary hub: the strategy as a checklist

Every rule of `strategy.md`, "The first launch", that the hub's logic (`public/js/vocab/`) carries, and the test that holds it. A rule with no
line in the strategy is not in the code; how a rule is carried out (below, *how*) is named so it can be questioned. Before a change to the
hub is pushed, a separate reviewer checks the code against this list (Rafael, 17 Dec 2026, after an audit found rules invented in code).

| Strategy | Rule | Test |
| --- | --- | --- |
| Items | Words and fixed phrases; forms are Grammar's (a word's forms only on its card) | test-vocab-learn: the sets |
| Sets | A1's lessons are the sets, in the course's order; a word in the first set that has it (*how*: a set's phrases first, then its words) | test-vocab-learn: the sets |
| Learning a set | Batches of 3, 5, 8 or 10, 5 unless chosen | test-vocab-learn: a batch |
| | Card, then recognise twice (from the word, from its sound), find it twice (choose the Italian word, then build it; a word of 1–2 letters chosen twice), type it twice from its meaning or picture, never its sound; harder only after a right answer | test-vocab-learn: all right; recognised; found; typed from |
| | At least 4 other questions between the two typings; fillers (the batch's planted words, then the set's) stand between where nothing else is left, and count nothing (*accepted*: a learner's very first batch of one word, with nothing planted anywhere, has nothing to stand between) | test-vocab-learn: at least 4; one word alone; fillers; test-vocab-memory: a filler |
| | A miss shows the answer (screen), steps back one level, needs one right answer there, keeps its right answers, comes again a few questions later (*how*: at least 3 other questions after a miss, 2 after a right answer, where there are any; 3–4 words open at once) | test-vocab-learn: a miss at a typing; two other questions between |
| | Second miss: its card again; third: out of the batch, unplanted, first in the next | test-vocab-learn: missed twice; three times; comes first |
| | Speaking on: said right can stand in for one find-it answer, never a typing (*how*: every other word, by its seed, says its second find-it answer; the screens don't offer speaking yet) | test-vocab-learn: said right is a find-it answer; saying only at find it |
| | Planted (tier 1, bronze) by its **second right typed answer in one learning session** (rows carry the session's id), asked at the recall level (a typing that stands in for a choice where no fair choice exists doesn't count, and is never from its sound); back the next day | test-vocab-memory: typed once / twice / two sessions / one day and the next / a miss between |
| | Next batch offered when a batch is planted | test-vocab-learn: nextBatch |
| Reviews | Due words, most likely forgotten first | test-vocab-reviews: what's due |
| | 10, 20, 50 or all, 20 unless chosen; "more due: continue?" | test-vocab-reviews: sizes |
| | Every review asks from memory: typed (from meaning, picture or sound) or said; never a choice or tiles | test-vocab-reviews: every word at every tier; a bronze word the next day; turns |
| | A miss: answer shown (screen), one tier down, back in the same review, first to choose or build, then typed until right; those repairs prove nothing (the answer was shown) | test-vocab-reviews: a miss; its repairs |
| Fixed scale | Back when the next tier can be proven: 1, 2, 4, 7, 14, 30, 60, 120, 240 days; the day after a miss | test-vocab-memory: the fixed scale; a miss |
| Tiers | Proven by the gap, **one tier at a time**; same-day repeats add nothing | test-vocab-memory: tiers 1 to 10, one a step; same day |
| | A miss: one step down, never below 1, at most one a day | test-vocab-memory: a miss; never below 1 |
| | Only recall proves a tier; choices and tiles teach | test-vocab-memory: a right choice stays; not silver by a choice |
| What counts | Right from memory good, wrong again; nothing in between | test-vocab-memory |
| | Help (tiles, hint, answer shown) proves nothing | test-vocab-memory: help, tiles |
| | A choice has 4 options (*how*: tiles are the word's letters, or a phrase's words, and 2 extra from nearby words; none of the other 3 choices could also be right, e.g. lì and là; words with words, phrases with phrases first; where 3 fair ones can't be found, the word is typed instead; a word of 1–2 letters isn't built from tiles) | test-vocab-learn: every word's questions |
| | Typing slip (an accent, one letter) is almost: a second try; one that makes another real word is wrong | test-vocab-learn: typed |
| Progress | Recall (tier 5+), learned (tier 1+), due | test-vocab-memory: the hub's numbers |
| | A set's tier: its weakest word's; none while a word isn't planted | test-vocab-memory: a set's tier |
| Skipping | "I know this" and "Test me": typed once; passed start at tier 5; a failed "I know this" is learned as usual, its card seen | test-vocab-learn: I know this; test-vocab-reviews: Test me |
| Speaking | Off unless on; "can't speak now"; not understood: one more try, then "couldn't check", moving nothing; understood but different is a miss; in a review, a word not understood twice comes again later, not spoken | test-vocab-learn: speaking |
| Sweet spot | 80–90% right, measured on real answers; the simulated learner's figure is held so a change shows (62% since every review is typed, 17 Dec night; 55–70% band) | test-vocab-reviews: simulated learners |

| Screens | The hub, a set's page, a word's page, learning, a review, Test me and their ends, as the approved mockups (15 Dec); a tap in the moment the screen changes is let go (no double answers); pictures that can't come: the question in words | tests/e2e/vocab.py |

**Open:** the simulated learner types a bronze word right the next day only 41% of the time (tier 2 and up 86–95%); measured on Rafael's real answers first.

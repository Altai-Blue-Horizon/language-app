# The Vocabulary hub: the strategy as a checklist

Every rule of `strategy.md`, "The first launch", that the hub's logic (`public/js/vocab/`) carries, and the test that holds it. A rule with no
line in the strategy is not in the code; how a rule is carried out (below, *how*) is named so it can be questioned. Before a change to the
hub is pushed, a separate reviewer checks the code against this list (Rafael, 17 Dec 2026, after an audit found rules invented in code).

| Strategy | Rule | Test |
| --- | --- | --- |
| Items | Words and fixed phrases; forms are Grammar's (a word's forms only on its card) | test-vocab-learn: the sets |
| Sets | A1's lessons are the sets, in the course's order; a word in the first set that has it (*how*: a set's phrases first, then its words) | test-vocab-learn: the sets |
| Learning a set | Batches of 3, 5, 8 or 10, 5 unless chosen | test-vocab-learn: a batch |
| | Card, then recognise → find it → recall, harder only after a right answer | test-vocab-learn: all right |
| | A miss steps back one level, comes again a few questions later (*how*: at least 3 other questions, at least 2 after a right answer, where there are any; 3–4 words open at once so others can stand between) | test-vocab-learn: a miss at recall; two other questions between |
| | Planted (tier 1) once **typed** from memory; said right is typed next | test-vocab-memory: planted only by typing; test-vocab-learn: said right at recall |
| | Next batch offered when a batch is planted | test-vocab-learn: nextBatch |
| Reviews | Due words, most likely forgotten first | test-vocab-reviews: what's due |
| | 10, 20, 50 or all, 20 unless chosen; "more due: continue?" | test-vocab-reviews: sizes |
| | Asked at the stage of the next tier it can reach today, the exercise turning | test-vocab-reviews: stage, tier-4 a week on, turns |
| | A miss: answer shown (screen), one tier down, back in the same review until typed right; those repairs prove nothing (the answer was shown) | test-vocab-reviews: a miss; its repairs |
| Fixed scale | Back when the next tier can be proven: 1, 2, 4, 7, 14, 30, 60, 120, 240 days; the day after a miss | test-vocab-memory: the fixed scale; a miss |
| Tiers | Proven by the gap, **one tier at a time**; same-day repeats add nothing | test-vocab-memory: tiers 1 to 10, one a step; same day |
| | A miss: one step down, never below 1, at most one a day | test-vocab-memory: a miss; never below 1 |
| | Stages: 1–2 recognise, 3–4 find it, 5+ recall; only recall proves 5+ | test-vocab-reviews: stages; test-vocab-memory: a choice after a week stays at 4 |
| What counts | Right from memory good, wrong again; nothing in between | test-vocab-memory |
| | Help (tiles, hint, answer shown) proves nothing; reviews use none | test-vocab-memory: help, tiles; test-vocab-reviews: no tiles |
| | A choice needs 4 options (*how*: none of the other 3 could also be right, e.g. lì and là; words with words, phrases with phrases first; where 3 fair ones can't be found, the word is typed instead; a word of 1–2 letters isn't built from tiles) | test-vocab-learn: every word's questions |
| | Typing slip (an accent, one letter) is almost: a second try; one that makes another real word is wrong | test-vocab-learn: typed |
| Progress | Recall (tier 5+), learned (tier 1+), due | test-vocab-memory: the hub's numbers |
| Skipping | "I know this" and "Test me": typed once; passed start at tier 5; a failed "I know this" is learned as usual, its card seen | test-vocab-learn: I know this; test-vocab-reviews: Test me |
| Speaking | Off unless on; "can't speak now"; not understood: one more try, then "couldn't check", moving nothing; understood but different is a miss; in a review, a word not understood twice comes again later, not spoken | test-vocab-learn: speaking |
| Sweet spot | 80–90% right, measured on real answers; the simulated learner's figure is held so a change shows (74%, 17 Dec) (70–80% band) | test-vocab-reviews: simulated learners |

**Open, for Rafael:** a set's tier (the strategy says each set shows its tier, not how it's worked out).

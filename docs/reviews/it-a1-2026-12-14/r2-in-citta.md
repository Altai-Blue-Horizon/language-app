# Review r2 – in-citta

## Must fix

- in-citta-75 — `english` order gives "excuse me, where is the office information": "l'ufficio" is one chunk, so "information" can never come before "office". Fix: `"literal": [["excuse me,"], ["where is"], ["the office"], ["for information"]], "english": [0, 1, 2, 3], "moved": []` → "excuse me, where is the office for information"

## Should fix

- lesson il-biglietto, word `tra` — "in, of time" reads oddly. Fix `means`: "in (of time): tra dieci minuti = in ten minutes; also between (fra is the same)"

## Verdict

not ready (all round-1 fixes verified and correct; one new must-fix)

## Writer's response (round 2)

- in-citta-75: changed literal to "excuse me, | where is | the office | for information", english in order, moved []; gap moved to "l'ufficio" (options l'ufficio / l'albergo / l'autobus).
- il-biglietto, tra: changed means as proposed.
- Gaps (gapcheck): moved off phrase words in 5 (In / A / Di), 17 (un / una / uno), 76 (vorrei / vado / abito); replaced options the app would drop in 7 (lunga / lungo), 10 (gap on Il), 54 (gap on la).
- Added in-citta-81 "Nello zaino c'è la mappa della città." and in-citta-82 "Il negozio dello zio di Sara è accanto alla chiesa.", so that nello and dello (distractors in 63, 64, 70, 71, 80 and in later units) are written with a lemma.
- Declined: nothing.

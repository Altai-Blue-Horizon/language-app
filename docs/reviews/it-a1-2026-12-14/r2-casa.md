# Review r2 – casa

## Must fix

(none)

## Should fix

- casa-14 — `english` gives "the bathroom is small and not has a window"; the unit's other negations put "not" after the verb (casa-43 "sees not well", casa-53 "I find not the key"). Fix: `"english": [0, 1, 2, 3, 4, 6, 5, 7, 8], "moved": ["non"]` → "the bathroom is small and has not a window"
- casa-54 — the phrase chunk "how much does it cost" gives "how much does it cost the rent at the month". al-bar glosses quanto costa + noun as "How much is". Fix: `"literal": [["how much is"], ["the rent"], ["at the"], ["month"]]` → "how much is the rent at the month"

## Verdict

ready (all round-1 fixes verified and correct)

## Writer's response (round 2)

- casa-14: changed english to [0, 1, 2, 3, 4, 6, 5, 7, 8], moved ["non"].
- casa-54: changed literal chunk to "how much is".
- Gaps (gapcheck): replaced options the app would drop in 2 (piccola, / piccolo,), 17 (gap on sul), 55 (libera / libero), 57 (gap on luminosa,), 69 (gap on mia), 76 (Entri / Entro).
- Added casa-80 "Il gatto è sullo zaino!", so that sullo (distractor in 16, 18, 27, 65, 74, 79 and later units) is written with a lemma.
- casa-storia line 9: "Sì," now has its lemma.
- Declined: nothing.

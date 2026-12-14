# Review r2 – giornata

## Must fix

- giornata-36 — `english` gives "never I drink not the coffee": a double negative that says the opposite. Gloss mai as "ever", as the word note ("also ever") and weekend-35 do. Fix: `"literal": [["not"], ["I drink"], ["ever"], ["the"], ["coffee"]], "english": [1, 0, 2, 3, 4], "moved": ["Non"]` → "I drink not ever the coffee"
- giornata-43 — same problem: "never I have not breakfast". Fix: `"literal": [["not"], ["I have"], ["ever"], ["breakfast"]], "english": [1, 0, 2, 3], "moved": ["Non"]` → "I have not ever breakfast"
- giornata-44 — gap option "di" is also correct: "essere di casa" means to be like one of the family, or a regular somewhere, so "Sei già di casa?" = "Are you already one of the family?". Fix: `"gap": { "index": 2, "options": ["a", "da", "con"] }` (not "in": "Sei già in casa?" is correct too)

## Should fix

- lesson vado-al-lavoro, word `verso` — "around, of time" reads oddly. Fix `means`: "around (of time): verso le otto; also towards"

## Verdict

not ready (all round-1 fixes verified and correct; three new must-fixes)

## Writer's response (round 2)

- giornata-36, 43: glossed mai as "ever", english and moved as proposed.
- giornata-44: changed gap options to a / da / con.
- vado-al-lavoro, verso: changed means as proposed.
- giornata-59, 60, 62: sono / è now carry the lemma essere (they aren't part of the phrase).
- Gaps (gapcheck): 24 is now "A che ora torni a casa?" with the gap on a (a / di / con); replaced options the app would drop in 14 (lava / lavo), 56 (gap on Il), 63 (gap on una), 64 (Cucini / Cucino), 83 (gap on mia).
- Added giornata-84 "Comincio a lavorare alle nove.", 85 "Quando cominci a lavorare?", 86 "A che ora finisci di lavorare?" and 87 "Mi piace aiutare mia madre in cucina.", so that the taught forms comincio, cominci, finisci and aiutare used as distractors are written.
- Kept: the gap of 58 "Scusa, ho fretta!" stays on a phrase word, because the sentence has no word with a lemma.

# Review r2 – tempo-libero

## Must fix

- tempo-libero-47 — `english` gives "never I watch not the television": a double negative that says the opposite. Gloss mai as "ever", as giornata's word note and weekend-35 do. Fix: `"literal": [["not"], ["I watch"], ["ever"], ["the"], ["television"]], "english": [1, 0, 2, 3, 4], "moved": ["Non"]` → "I watch not ever the television"

## Should fix

- tempo-libero-10 — `english` puts "early" before "the morning" ("I run early the morning"), but `moved` is empty. Fix: `"moved": ["presto"]`

## Verdict

not ready (all round-1 fixes verified and correct; one new must-fix)

## Writer's response (round 2)

- tempo-libero-47: glossed mai as "ever", english and moved as proposed.
- tempo-libero-10: changed moved to ["presto"].
- Gaps (gapcheck): replaced options the app would drop in 14 (gap on La), 23 (canta / canto), 80 (tornare / torni); 33 and 42 are fixed by forms that the new sentences in giornata and casa write.
- Kept: the gap of 77 "D'accordo, a domani!" stays on a phrase word, because the sentence has no word with a lemma.
- Declined: nothing.

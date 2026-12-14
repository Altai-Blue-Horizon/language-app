# Review r2: tempo

Round-1 fixes: all applied. tempo-14, tempo-21, tempo-45, the task prompt and the mare note are correct; tempo-31 still has a problem (below).

## Must fix

- **tempo-31** (round-1 fix): "fresco" is also right in the gap, and wrong[0] "Ad aprile la mattina è fresco." is correct Italian. "La mattina" can mean "in the mornings", and "è fresco" can mean "it's cool" with no subject, like "qui è fresco". So the sentence means "In April it's cool in the mornings". Use a subject that can't be read as "in the morning". Fix: text `"Ad aprile l'acqua è ancora fresca."`, means `"In April the water is still cool."`, words `[["Ad","a"],["aprile","aprile"],["l'acqua","acqua"],["è","essere"],["ancora","ancora"],["fresca","fresco"]]`, literal `[["In"],["April"],["the water"],["is"],["still"],["cool"]]`, english `[0,1,2,3,4,5]`, concepts `["gender"]`, wrong `["Ad aprile l'acqua è ancora fresco.", "Ad aprile la acqua è ancora fresca."]`, gap `{ "index": 5, "options": ["fresco", "freschi", "fresca"] }`.
- **tempo-14**, gap option "neve" gives "Fa freddo, c'è vento e neve.", which is correct ("there's wind and snow"; round 1 said so itself). Fix options: `["nevico", "nevica", "nevicare"]`.
- **tempo-2**, wrong[1] "Oggi ha caldo." is correct Italian with another meaning: "(he/she) is hot today", the same avere-caldo the unit teaches. Fix: `"Oggi fanno caldo."`

## Should fix

- **tempo-43**, wrong[1] "Andiamo alla montagna domenica?" can be correct when it means one particular mountain ("to the mountain"). Fix: `"Andiamo al montagna domenica?"`

## Verdict

not ready

## Writer's response (round 2)

- tempo-31: replaced with "Ad aprile l'acqua è ancora fresca.", as proposed. The gap is fresco/fresca: "freschi" dropped out, because the app would replace it (no sentence writes it). (done)
- tempo-14: gap moved to "vento" (vento/venti): nevico and nevicare are written nowhere in the course, so the app would drop them. (done, in a different way)
- tempo-2: the sentence is now "Oggi fa caldo in città.", wrong ["Oggi fa calda in città.", "Oggi fanno caldo in città."], gap in/a/su. "Oggi ha caldo" is gone, and the gap is off the phrase word. (done)
- tempo-43: wrong[1] is now "Andiamo al montagna domenica?" (done)
- Gap check: tempo-1 is now "Che tempo fa oggi a Trento?" and tempo-4 "Oggi fa bel tempo a Trento." (gap a/in/di). Gaps moved off phrase words in tempo-13, -21, -25, -26, -32. Untaught distractors replaced in 19 gaps (piovi/piovo/nevico → pioggia/neve; freschi, bianchi, curiosi, grigi and the like dropped). gapcheck now reports 0 and 0.
- Declined: none.

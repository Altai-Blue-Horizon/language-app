# Review r1: tempo

## Must fix

- **tempo-14**, wrong[0] "Fa freddo, c'è il vento e neve." is acceptable Italian: "c'è vento e neve" (there's wind and snow) is correct, and the extra article only makes it a little clumsy. Learners who pick it are not wrong. Fix: `"Fa freddo, è vento e nevica."`

## Should fix

- **tempo-21**, "In inverno ci sono zero gradi." states it as a fact about the whole winter, which sounds odd. Fix: text `"In inverno ci sono spesso zero gradi."`, means `"In winter it's often zero degrees."` (add `["spesso", "spesso"]` after "sono" and the literal chunk `["often"]` after "there are"); wrong `["In inverno c'è spesso zero gradi.", "In inverno ci sono spesso zero grado."]`; the gap stays on "ci".
- **tempo-31** (form never shown): lesson le-stagioni teaches the form "fresca", but no correct sentence in the unit uses it (it only appears in wrong versions and gap options). Fix: text `"Ad aprile la mattina è fresca."`, means `"In April the mornings are cool."`, words `[["Ad","a"],["aprile","aprile"],["la","il"],["mattina","mattina"],["è","essere"],["fresca","fresco"]]`, concepts `["gender"]`, wrong `["Ad aprile la mattina è fresco.", "Ad aprile il mattina è fresca."]`, gap `{ "index": 5, "options": ["fresco", "fresca", "freschi"] }`.
- **tempo-45**, `english` order gives "there is a river: the Adige In Trento" (the colon lands in the middle). The Italian order already works as English. Fix: `"english": [0, 1, 2, 3, 4, 5]` ("In Trento there is a river: the Adige").
- **Task tempo-passeggiata**: the prompt says "Sara calls you from Trento", which puts you somewhere else, but then you suggest a walk by the lake together. Fix prompt: `"You're in Trento and Sara calls you. Tell her what the weather is like today, say which season you like best, and suggest a walk by the lake."`
- **Lesson in-montagna, word mare**: means "al mare = at the seaside", but tempo-46 uses "vado al mare" (to the seaside). Fix: `"sea: al mare = to or at the seaside"`.

## Verdict

not ready

## Writer's response

- tempo-14: wrong[0] is now "Fa freddo, è vento e nevica." (done)
- tempo-21: now "In inverno ci sono spesso zero gradi.", with the wrong versions as proposed; the gap stays on "ci". (done)
- tempo-31: now "Ad aprile la mattina è fresca." (gender), with the proposed wrong versions and gap. (done)
- tempo-45: english is now [0,1,2,3,4,5]. (done)
- Task tempo-passeggiata: the prompt is now "You're in Trento and Sara calls you. …" (done)
- in-montagna, word mare: means is now "sea: al mare = to or at the seaside". (done)
- Declined: none.

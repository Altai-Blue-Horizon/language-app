# Review r2 – lavoro

Round-1 fixes checked: applied. lavoro-19, -26, -64 and -65 are open again, because the app fills in a random option. On how the app fills gaps, see r2-ciao.md:
- a 2-option gap gets a random third option from the lesson's and earlier words;
- an option that is already in the sentence or isn't taught yet is dropped;
- with 3 or more written distractors, the app uses the first 2 it can keep.

"uno" is taught only in al-bar, so in this unit the app drops it and fills in a random form, often "il" or "la".

## Must fix

- **lavoro-5, gap:** "cameriere" is already in the sentence, so the app drops it and adds 2 random forms. "lei è insegnante/barista/medico" is correct. Fix: gap `{ "index": 3, "options": ["lei", "io", "tu"] }`.
- **lavoro-6, gap:** "Uno" is dropped, and the filler "Un" makes "Un medico è irlandese." Fix: gap `{ "index": 2, "options": ["è", "e", "a"] }` (articles are trained in -7, -8, -60, -84).
- **lavoro-10, gap option "la":** "Marco, fa la barista." ("Marco, she's a barista") is correct. Fix: options `["il", "lo", "uno", "di"]`. In unit 2 the app shows il/lo/di; from al-bar on, il/lo/uno. "un" would be a role ("fa un barista nel film").
- **lavoro-14, gap:** the filler "la" makes "Emma è la studentessa irlandese." Fix: options `["una", "un", "uno", "il"]`.
- **lavoro-15, gap:** the filler "il" makes "Marco è il barista italiano." Fix: options `["un", "una", "uno", "lo"]`.
- **lavoro-19, gap:** the filler "ufficio", "negozio" or "albergo" makes a correct sentence. Fix: gap `{ "index": 3, "options": ["un", "una", "uno", "lo"] }`.
- **lavoro-22, gap:** the filler "che" makes "Lavori in che negozio?" Fix: options `["un", "una", "uno", "lo"]`.
- **lavoro-25, gap:** the filler "cameriera", "barista" or "studentessa" makes a correct sentence. Fix: options `["commessa", "commesso", "cameriere"]`.
- **lavoro-26, gap:** "fare" is dropped (never a taught form). The filler "fai", "faccio" or "è" gives "Paolo, fai l'autista!" / "Paolo è l'autista." Fix: options `["fa", "lavora", "abita"]`.
- **lavoro-27, gap option "No":** "No, sono autista, sono commesso." is correct, with only a comma between them. Fix: options `["Non", "Di", "Con"]`.
- **lavoro-30, gap:** "lavorare" is dropped, and the filler "abita" or "è" makes "Lei dove abita?" / "Lei dove è?" Fix: options `["lavora", "lavori", "lavoro"]`.
- **lavoro-31, wrong "Sara lavori con Chiara in un negozio.":** this reads as "Sara, lavori con Chiara…" ("Sara, you work with Chiara"), which is correct. Fix: `"Sara lavora con Chiara a un negozio."`
- **lavoro-55, gap:** the filler "il" makes "Lui è il collega di Marco." Fix: options `["un", "una", "uno", "lo"]`.
- **lavoro-56, gap:** the filler "noi", "insieme" or "qui" makes a correct sentence ("Siamo insieme."). Fix: options `["colleghi", "collega", "amico"]`.
- **lavoro-57, gap:** "amici" is dropped, and the filler "collega" or "medico" makes a correct sentence. Fix: options `["amico", "amica", "studentessa"]`.
- **lavoro-58, wrong "Chiara è amico di Sara." and gap option "amico":** this reads as "Chiara, è amico di Sara." ("Chiara, he's Sara's friend"). The filler "collega" is also correct. Fix: wrong `["Chiara è amici di Sara.", "Chiara è amica da Sara."]`, gap `{ "index": 3, "options": ["di", "a", "in"] }`.
- **lavoro-63, gap:** "signor" is dropped (not a taught form), and the fillers "signore", "ragazza" and "collega" all make a correct greeting. Fix: text "Buongiorno, signora Rossi!", means "Good morning, Mrs Rossi!", words `[["Buongiorno,"],["signora","signore"],["Rossi"]]`, literal `[["Good morning,"],["Mrs"],["Rossi"]]`, english `[0,1,2]`, wrong `["Buongiorno, la signora Rossi!", "Buongiorno, signiora Rossi!"]`, gap options `["signora", "signore", "ragazza"]`.
- **lavoro-64, gap:** the filler can be "signora" ("signora Rossi", r1's must-fix again). Fix: options `["signor", "signore", "ragazzo"]`.
- **lavoro-65, gap:** the filler can be "lavorate" ("Marco e Sara, lavorate insieme!", r1's must-fix again). Fix: options `["lavorano", "lavora", "lavoro"]`.
- **lavoro-68, gap:** the filler "che" or "come" makes "Che facciamo?" / "Come facciamo?" "Chi facciamo?" is also fine in children's role play. Fix: options `["Cosa", "Di", "Con"]`.
- **lavoro-70, gap:** the filler "medico" makes "Il medico è francese." Fix: options `["cuoco", "cuoca", "infermiera"]`.
- **lavoro-71, wrong "Anna è infermiere in ospedale.":** this reads as "Anna, è infermiere…" ("Anna, he's a nurse"). Fix: `"Anna è infermieri in ospedale."`
- **lavoro-73, wrong "Lavoro alla casa.":** this is correct ("I'm working on the house"). Fix: `"Lavoro al casa."`
- **lavoro-74, gap:** the filler "difficile", "facile" or "bello" makes a correct sentence. Fix: options `["interessante", "bella", "italiana"]`.
- **lavoro-75, gap:** same ("facile", "interessante"). Fix: options `["difficile", "bella", "tedesca"]`.
- **lavoro-77, gap:** "belle" is dropped, and the filler "interessante", "difficile" or "facile" makes a correct sentence. Fix: options `["bella", "bello", "italiano"]`.
- **lavoro-80, gap:** the filler "interessante" makes "…difficile, ma interessante." Fix: options `["bello", "bella", "italiana"]`.
- **lavoro-81, gap:** the filler "commessa," or "cameriera," makes "Lei fa la commessa". Fix: options `["cuoca,", "cuoco,", "cameriere,"]`.
- **lavoro-82, gap:** the filler "il" makes "Facciamo il lavoro interessante." Fix: options `["un", "una", "uno", "lo"]`.

## Should fix

- **lavoro-12, gap:** "a" is already in the sentence, so it is dropped and a filler is added (mostly harmless). Fix: options `["di", "in", "e"]`.
- **lavoro-24, gap:** "uno" is dropped (the fillers are mostly wrong). Fix: options `["un", "una", "uno", "lo"]`.
- **lavoro-47, wrong "Cosa Sara studio?":** this reads as "Cosa, Sara, studio?" Fix: `"Cose studia Sara?"`
- **Task al-lavoro, prompt:** "in Milano" → "in Milan".

## Verdict

not ready

## Writer's response (round 2)

- **Must fix:** all applied as proposed. Every gap now has at least 3 options, none already elsewhere in the sentence, all taught forms; check-unit `ok`.
- **Should fix:** the quick ones are applied (wrong versions, english/literal orders, prompts with English city names).
- **Not done:** phrase-note edits (stress hints for buonanotte, grazie-mille, mi-chiamo and others; ancora's note), left for time.

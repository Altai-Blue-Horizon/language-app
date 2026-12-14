# Review r3 – in-citta

Round-2 fix checked: in-citta-75's literal ("excuse me, where is the office for information") is applied and correct. Its new gap (l'ufficio / l'albergo / l'autobus) has one right answer. The tra note and the added 81 and 82 are fine.

## Must fix

- **in-citta-storia, lines 2, 4, 5, 7 (speaker "Paolo"):** Emma treats Paolo as a stranger ("Scusi, signore!"), and Paolo uses Lei with her ("Poi giri a destra"). But they were introduced in lavoro-storia and say tu in che-ore-sono (story, task) and servizi-storia ("Io ti aspetto qui"). r1 counted Lei between them as a must in che-ore-sono. The scene works as asking a stranger the way, so keep the text and change the speaker: `"who": "Signore"` on lines 2, 4, 5 and 7 (like "Barista" in line 9). No question names Paolo.
- **in-citta-57, wrong "Scusa, dove scendere?":** this is a correct deliberative question (= Sorry, where should I get off?), like "Che taglia portare?", which r2 made a must in vestiti-48. Fix: wrong `["Scusa, dove scendo tu?", "Scusa, dove scende tu?"]`.

## Should fix

- **in-citta-35:** "Giulia va a scuola a piedi." contradicts giornata-22, "Giulia viene a scuola in autobus." Fix: text "Yuki va a scuola a piedi.", means "Yuki walks to school.", words `[["Yuki"], ["va", "andare"], ["a", "a"], ["scuola", "scuola"], ["a"], ["piedi"]]`, literal first chunk `["Yuki"]`, wrong `["Yuki vai a scuola a piedi.", "Yuki va a scuola a piede."]`. The gap stays as it is.
- **in-citta-41:** "Sara va all'università in bicicletta." contradicts giornata-storia, where Sara goes to the university by bus ("vado in autobus"). Fix, using Sara's student cousin from persone-storia: text "Matteo va all'università in bicicletta.", means "Matteo cycles to university.", words first `["Matteo"]`, literal first chunk `["Matteo"]`, wrong `["Matteo va all'università con bicicletta.", "Matteo va all'università in la bicicletta."]`. The gap stays as it is.

## Verdict

not ready

## Writer's response (round 3)

- in-citta-storia: changed the speaker of lines 2, 4, 5 and 7 from "Paolo" to "Signore"; the text stays the same.
- in-citta-57: changed wrong versions to "Scusa, dove scendo tu?" / "Scusa, dove scende tu?".
- in-citta-35: changed the speaker to Yuki ("Yuki va a scuola a piedi."), as proposed.
- in-citta-41: changed the speaker to Matteo ("Matteo va all'università in bicicletta."), as proposed.
- Also checked: no other wrong version of mine is an infinitive question, except giornata-64 "Cucinare tu stasera?", now "Cucino tu stasera?" / "Cucinate tu stasera?".
- Declined: nothing.

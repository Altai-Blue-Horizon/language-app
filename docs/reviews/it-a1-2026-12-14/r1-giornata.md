# Review r1 – giornata

## Must fix

- giornata-7 — wrong version "Lavo con l'acqua fredda." is correct Italian: *lavare* without an object means "I do the washing (dishes, clothes) with cold water". Fix: replace it with "Mi lavo con la acqua fredda."
- giornata-7 — `english` order gives "I wash myself with cold the water" ("l'acqua" is one chunk). Fix: `"literal": [["myself"], ["I wash"], ["with"], ["water"], ["cold"]], "english": [1, 0, 2, 4, 3]` → "I wash myself with cold water"
- giornata-20 — `english` order gives "I I come also". Fix: `"literal": [["come"], ["too"], ["I"]], "english": [2, 0, 1]` → "I come too"
- giornata-27 — `english` order gives "I finish working of at the five". Fix: `"english": [0, 1, 2, 3, 4]` → "I finish of working at the five"
- giornata-64 — `english` order gives "you you cook tonight". Fix: `"literal": [["cook"], ["you"], ["tonight"]], "english": [1, 0, 2]` → "you cook tonight"
- giornata-66 — `english` order gives "we we come also". Fix: `"literal": [["come"], ["too"], ["we"]], "english": [2, 0, 1]` → "we come too"
- giornata-75 — gap option "di" is also correct: "La vita di Bari è bella" means "Bari's (city) life is nice". Fix: `"gap": { "index": 2, "options": ["a", "in", "da"] }`
- giornata-81 — `english` order gives "Marco and I we have the same hours". Fix: `"literal": [["I"], ["and"], ["Marco"], ["have"], ["the"], ["same"], ["hours"]]` (english unchanged) → "Marco and I have the same hours"

## Should fix

- giornata-12 — `english` gives "I have breakfast usually at the café". Fix: `"english": [0, 1, 2, 3], "moved": []` → "usually I have breakfast at the café"
- giornata-51 — the comma sits on "you help,", so the English reads "you help, me please". Fix: `"literal": [["me"], ["you help"], ["please"]]` → "you help me please"
- giornata-57 — wrong version "Vado in letto alle undici." is heard in northern regional Italian (Veneto). Fix: replace it with "Vado a letto all'undici." (a likely slip after "all'una")
- giornata-59, giornata-60, giornata-62 — the literal joins the verb and the phrase into one chunk ("I'm late", "is on time", "is late"), although è/sono is a separate word (and the gap of giornata-60 is on "è"). Fix: giornata-59 `"literal": [["sorry,"], ["I am"], ["late"]], "english": [0, 1, 2]`; giornata-60 `"literal": [["the"], ["train"], ["is"], ["on time"]], "english": [0, 1, 2, 3]`; giornata-62 `"literal": [["the"], ["water bus"], ["is"], ["late"]], "english": [0, 1, 2, 3]`
- giornata-64 — "Cucina" is also the imperative ("Cucina tu stasera!" = "you cook tonight!"), so only the "?" makes the distractor wrong. Fix: `"wrong": ["Cucinare tu stasera?", "Cucino tu stasera?"]`, `"gap": { "index": 0, "options": ["Cucini", "Cucinare", "Cucino"] }`
- giornata-73 — literal "hours … is" makes the English read "the my hours of work is". Fix: change the literal chunk "hours" to "schedule"
- giornata-53, giornata-61 — "Nonna" is glossed "Granny" here but "Grandma" in famiglia, persone and other units. Fix: change the literal chunk "Granny" to "Grandma"

## Verdict

not ready

## Writer's response

- giornata-7: replaced wrong version with "Mi lavo con la acqua fredda."; changed literal to "myself | I wash | with | water | cold", english [1, 0, 2, 4, 3].
- giornata-20, 64, 66: changed literal to verb, too/tonight, pronoun with no doubled pronoun, as proposed.
- giornata-27: changed english to [0, 1, 2, 3, 4].
- giornata-75: changed gap options to a / in / da.
- giornata-81: changed literal "we have" to "have".
- giornata-12: changed english to [0, 1, 2, 3], moved [].
- giornata-51: changed literal to "me | you help | please".
- giornata-57: replaced "Vado in letto…" with "Vado a letto all'undici.".
- giornata-59, 60, 62: split the verb from the phrase in literal, as proposed.
- giornata-64: changed wrong versions to "Cucinare tu stasera?" / "Cucino tu stasera?", gap Cucini / Cucinare / Cucino.
- giornata-73: changed literal "hours" to "schedule".
- giornata-53, 61: changed literal "Granny" to "Grandma".
- Declined: nothing.

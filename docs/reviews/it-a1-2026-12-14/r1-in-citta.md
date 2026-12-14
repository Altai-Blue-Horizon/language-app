# Review r1 – in-citta

## Must fix

- in-citta-34 — gap option "Che" is correct in colloquial central and Tuscan Italian ("Che vai in centro?" = "Are you going to the centre?", interrogative *che*), so the gap has two acceptable answers. Fix: `"gap": { "index": 0, "options": ["Come", "Chi", "Quanto"] }`
- in-citta-55 — `english` order gives "Sara, you you get on also" (the subject is in both "you get on" and "you"). Fix: `"literal": [["Sara,"], ["get on"], ["too"], ["you"]], "english": [0, 3, 1, 2]` → "Sara, you get on too"

## Should fix

- in-citta-54 — "salgo qui per la stazione?" is an odd order. A native puts the destination first. Fix: text "Scusi, per la stazione salgo qui?", `"words": [["Scusi,"], ["per", "per"], ["la", "il"], ["stazione", "stazione"], ["salgo", "salire"], ["qui", "qui"]]`, `"literal": [["excuse me,"], ["for"], ["the"], ["station"], ["I get on"], ["here"]], "english": [0, 4, 5, 1, 2, 3]`, `"wrong": ["Scusi, per la stazione salo qui?", "Scusi, per il stazione salgo qui?"]`, `"gap": { "index": 4, "options": ["salgo", "salo", "salire"] }`
- in-citta-61 — wrong version "Quale linea va in San Marco?" is not clearly wrong: Venetians say "in San Marco" for the sestiere (district). Fix: replace it with "Quale la linea va a San Marco?"
- in-citta-65 — literal "at the" makes the English read "let's meet in front at the church". Fix: `"literal": [["let's meet"], ["in front"], ["of the"], ["church"]]`
- in-citta-69 — English shows "I am a Irish tourist". Fix: `"literal": [["I am"], ["an"], ["tourist"], ["Irish"]]`

## Verdict

not ready

## Writer's response

- in-citta-34: changed gap options to Come / Chi / Quanto.
- in-citta-55: changed literal to "Sara, | get on | too | you", english [0, 3, 1, 2].
- in-citta-54: changed to "Scusi, per la stazione salgo qui?" with new literal, wrong versions and gap, as proposed.
- in-citta-61: replaced the wrong version "in San Marco" with "Quale la linea va a San Marco?".
- in-citta-65: changed literal "at the" to "of the".
- in-citta-69: changed literal "a" to "an".
- Declined: nothing.

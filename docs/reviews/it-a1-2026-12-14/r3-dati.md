# Review r3: dati

Round-2 fixes checked and correct: the compilare note, dati-20, 26, 25, 14, 12, 30 (ha / è / hai), 63 (un / una / uno), 61 and 62 (should fixes). I also checked the gaps the writer changed after running gapcheck (1, 3, 6, 9, 10, 11, 13, 18, 27, 28, 29, 35, 41, 44, 47, 52, 55, 58, 59, 66). Each has exactly one right answer.

Full pass: no Italian errors. The facts are right (Siena's postcode is 53100 and its dialling code is 0577; Via di Città is a real street there). Elena uses Lei throughout the story. The cast fits the earlier units: Emma is Irish, has her residence in Dublin and is a student. The phone part of the can-do is covered by servizi ("Qual è il tuo numero di cellulare?").

## Must fix

(none)

## Should fix

- **Task dati-il-modulo**: some parts pass without the thing being said. Parts are matched word by word (`partsSaid`), so:
  - "sono" alone passes "say your name" ("Sono nata il tre marzo" passes it).
  - "il mio cognome" passes "spell your surname" without any spelling.
  - "con l'" can never match, because "l'acca" is one word.
  - Fix part 1 accept: `["mi chiamo", "il mio nome è", "il mio nome"]`.
  - Fix part 2 accept: `["si scrive", "con la", "con l'acca", "doppia"]`.

## Verdict

ready

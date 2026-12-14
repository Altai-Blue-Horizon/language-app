# Review r3: weekend

Round-2 fixes checked and correct:

- weekend-10 (wrong version "lo fine settimana"; gap il / lo / gli).
- The gaps of 2, 3, 4, 6, 12, 18, 19, 20, 21, 27, 31, 32 and 73.
- 35 (Sei / Hai / Ha) and 39, 42 (on "è").
- 46, 48, 54, 49, 50, 59, 68, 61, 62, 75 and 76.
- The task's new swim and sunbathe parts, and 45.

The gaps the writer changed after running gapcheck (7, 11, 22, 38, 43, 52, 53, 55, 57, 60, 70) each have one right answer. Every passato prossimo uses the right auxiliary, and every participle agrees. The otherGender lines are present where a speaker or listener could be a man or a woman. Giulia and Emma say tu to each other (as in messaggi), the Torre dell'Elefante and the Poetto are real places, and nothing is unsafe for children.

## Must fix

(none)

## Should fix

- **Task weekend-vacanza, part "say how you travelled"**: its accept "ho preso" is also inside "ho preso il sole", so saying you sunbathed passes this part too. Fix accept: `["in aereo", "in treno", "in nave", "in macchina", "in autobus", "ho preso l'aereo", "ho preso il treno", "ho preso la nave", "ho preso l'autobus"]`.
- **weekend-14**, "Un mese fa Emma ha lavorato in un bar.": in every other unit Emma is a travelling student (lavoro: "sono studentessa"), and her postcard in unit 20 says nothing about a job. Give the sentence to another character. Fix: text `"Un mese fa Sara ha lavorato in un bar."`; means `"A month ago Sara worked in a café."`; replace Emma with Sara in words and literal, and in both wrong versions.
- **weekend-23**, means: "The Poetto beach" isn't natural English. Fix: `"Poetto beach is very long."`
- **weekend-60**, "Ieri è piovuto tutto il giorno.": the concept is "perfect", but the sentence uses essere, and the same pattern in weekend-63 is tagged "essere-perfect". Fix: concepts `["essere-perfect"]`.

## Verdict

ready

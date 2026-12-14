# Review r3: viaggio

Round-2 fixes: all applied and correct. viaggio-80's literal is Ask / you / …, story line 6 has Luca using tu ("Hai una prenotazione?"), viaggio-46 starts with "Can", -3, -8 and -53 have english null, and the task's parts 2 and 3 are tightened. The added viaggio-85 and the new gaps of -17 and -31 are fine.

## Must fix

- viaggio-75 (child safety): "Luca prenota una camera doppia per Ahmed e Yuki." The English says "a double room for Ahmed and Yuki", a man and a woman (scuola-6, weekend-42: Yuki is female), which reads as a couple. Fix: text "Luca prenota una camera singola per Yuki.", means "Luca is booking a single room for Yuki.", words `[["Luca"], ["prenota", "prenotare"], ["una", "uno"], ["camera", "camera"], ["singola", "singolo"], ["per", "per"], ["Yuki"]]`, literal `[["Luca"], ["books"], ["a"], ["room"], ["single"], ["for"], ["Yuki"]]`, english `[0, 1, 2, 4, 3, 5, 6]`, moved `["singola"]`, wrong `["Luca prenoti una camera singola per Yuki.", "Luca prenota una camera singolo per Yuki."]`. The gap stays (prenota / prenoti / prenoto); "doppia" is still used in viaggio-18.

## Should fix

- viaggio-47 and viaggio-49: after volere the infinitive needs "to" in English (tempo-libero-69 and -71 have "to come" and "to see"). The lines read "We want take the train" and "Ahmed and Yuki want go to Pisa". Fix: viaggio-47 literal chunk 1 "take" → "to take"; viaggio-49 literal chunk 4 "go" → "to go" ("Ahmed and Yuki want to go to Pisa").

## Verdict

not ready

## Writer's response (round 3)

- viaggio-75: replaced with "Luca prenota una camera singola per Yuki.", exactly as proposed; the gap stays prenota/prenoti/prenoto. (done)
- viaggio-47: literal chunk 1 is now "to take"; viaggio-49: literal chunk 4 is now "to go". (done)
- Declined: none. check-unit.mjs: ok. gapcheck: no untaught options; the only phrase-word gaps are in sentences with no lemma word (-14, -60, -61, -62).

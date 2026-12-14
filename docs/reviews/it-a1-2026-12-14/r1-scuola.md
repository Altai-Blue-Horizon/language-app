# Review r1: scuola

## Must fix

- **scuola-2**, `english` [0,1,3,2,4,5] gives "I do a of Italian course in Perugia". Fix: `"english": [0, 1, 2, 3, 4, 5]` ("I do a course of Italian in Perugia").
- **scuola-42**, `english` keeps the Italian order, "Not I understand: you can speak more slowly", which isn't English. No order of these chunks gives "I don't understand". Fix: `"english": null` (as scuola-30 does).

## Should fix

- **scuola-20** and **story scuola-storia line 9**: a native says "scrivere **sul** quaderno". "Nel quaderno" is understandable but sounds translated. Fix scuola-20: text `"Scrivete sul quaderno."`, words `[["Scrivete","scrivere"],["sul","su"],["quaderno","quaderno"]]`, literal `[["Write"],["on the"],["exercise book"]]`, wrong `["Scrivete sulla quaderno.", "Scrivete su il quaderno."]`, gap `{ "index": 1, "options": ["sullo", "sul", "sulla"] }`; means stays "Write in your exercise books.". Line 9: `"Bravi! Adesso scrivete tre parole nuove sul quaderno."` with `["sul", "su"]`.
- **Task scuola-prima-lezione**, part "ask her to speak more slowly" accepts "può ripetere" (can you repeat), which does not ask her to speak more slowly. Fix accept: `["più piano", "parlare più piano"]`.
- **Lesson nazionalita, words giapponese and cinese**: "one form" is misleading, because both have a plural, and the gaps offer giapponesi and cinesi. Fix: giapponese `"Japanese (same for he and she: Yuki è giapponese; plural giapponesi)"`; cinese `"Chinese (same for he and she; plural cinesi; say chee-NEH-zeh)"`.
- **Forms taught but never used in a correct sentence**: imparo, impari, capisci, giusto, sbagliato, egiziana, russa, straniero. Add one sentence for each:
  - in-classe: `"Imparo molto in questa classe."`, `"Impari l'italiano o lo spagnolo?"`
  - come-si-dice, after scuola-32: `"Capisci la domanda?"`, `"Sì, è giusto!"`, `"Questo numero è sbagliato."`
  - nazionalita: `"La madre di Ahmed è egiziana."`, `"La mia compagna di classe è russa."`, `"Vivo in un paese straniero."`

## Verdict

not ready

## Writer's response

- scuola-2: english is now [0,1,2,3,4,5]. (done)
- scuola-42: english is now null. (done)
- scuola-20: now "Scrivete sul quaderno.", with the proposed wrong versions and gap. Story line 9 now says "sul quaderno" (lemma su). (done)
- Task scuola-prima-lezione: "speak more slowly" now accepts only "più piano" and "parlare più piano". (done)
- giapponese and cinese: means now as proposed (same for he and she; plural -i). (done)
- Added the 8 proposed sentences as scuola-68 to scuola-75 (imparo, impari, capisci, giusto, sbagliato, egiziana, russa, straniero), each at the end of its lesson. (done)
- Declined: none.

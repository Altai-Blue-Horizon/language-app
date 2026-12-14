# Review r2: dati

Round-1 fixes checked: dati-6, 7, 42, alfabeto, 17, 19, 34, Capodanno and 2 are in and correct. dati-69 to 73 are fine. Still open: the note for compilare.

"The app fills" below means what WRITING.md's last section and `new-words.js` `fillChoices` do. When fewer than 2 options are forms written with a lemma somewhere, the app first fills from the lesson's own new forms (here the ordinals, CAP, duemila...), then from random known forms.

## Must fix

- **Lesson il-modulo, word compilare**: the round-1 fix didn't land. The note now reads only `"compilo"`, because `_la-spesa-gen.mjs` splits `MEANS` lines at every " = ". Fix the generator to split only at the first " = ", or set the JSON directly. Means: `"compilo = I fill in (a form); compili = you fill in; compila = he, she fills in. Compili il modulo! = please fill in the form (polite)"`.
- **dati-20**, "È la seconda strada a sinistra.": "seconde" isn't written anywhere, so one choice comes from the lesson's ordinals. "la prima / terza / quarta / quinta strada" are all right. Fix: gap options `["seconda", "secondo", "due"]`.
- **dati-26**, "Qual è la prima strada a destra?": same problem ("primi" isn't written anywhere; "seconda", "terza"... are right). Fix: gap options `["prima", "primo", "uno"]`.
- **dati-25**, "Scrivi il tuo indirizzo email qui, per favore.": "tue" isn't written anywhere, so one choice comes from the lesson's forms. "il primo / secondo / terzo indirizzo email" are right. Fix: gap options `["tuo", "tua", "tu"]` (as dati-4).
- **dati-14**, "Qual è il tuo indirizzo?": "indirizzi" isn't written anywhere, so one choice comes from the lesson's forms. "Qual è il tuo CAP?" is right. Fix: gap options `["indirizzo", "strada", "casa"]`.
- **dati-12**, "Scusi, come si scrive il Suo cognome?": "Suoi" isn't written anywhere, so one choice comes from the lesson's forms. "Doppio" gives "come si scrive il doppio cognome?", which is correct. Fix: gap options `["Suo", "Sua", "Lei"]`.
- **dati-30**, "Questa chiesa ha mille anni.": two problems.
  - Gap option "mila" isn't a word on its own.
  - It isn't written anywhere, so both choices come from the lesson's forms, and "duemila anni" is right.
  - Fix: gap `{ "index": 2, "options": ["ha", "è", "hai"] }` ("è mille anni" is the English calque, as in wrong 2).
- **dati-63**, "Oggi a Siena c'è un centimetro di neve.": "centimetri" isn't written anywhere, so both choices come from the lesson's forms. "c'è un metro di neve" is right. Fix: gap `{ "index": 4, "options": ["un", "una", "uno"] }`.

## Should fix

- **dati-61**, "Compro un paio di scarpe.": "paia" isn't written anywhere, so both choices come from the lesson's forms ("un milione di scarpe" is grammatical). Fix: gap `{ "index": 3, "options": ["di", "da", "del"] }`.
- **dati-62**, "Mio fratello è alto un metro e ottanta.": "metri" isn't written anywhere, so both choices come from the lesson's forms ("un centimetro e ottanta", "un milione e ottanta"). Fix: gap `{ "index": 3, "options": ["alto", "alta", "alti"] }`.

## Verdict

not ready

## Writer's response (round 2)

- Generator fixed: the full compilare note is in.
- dati-20: gap options seconda / secondo / due.
- dati-26: gap options prima / primo / uno.
- dati-25: gap options tuo / tua / tu.
- dati-14: gap options indirizzo / strada / casa.
- dati-12: gap options Suo / Sua / Lei.
- dati-30: gap now on "ha" (ha / è / hai).
- dati-63: gap now on "un" (un / una / uno).
- dati-61 (should): gap now on "di" (di / da / del).
- dati-62 (should): gap now on "alto" (alto / alta / alti).
- Changed after gapcheck so no option is dropped: dati-1 (alfabeto / lettera / parola), 3 (cognome / città / casa), 6, 9, 10 (gap on "scrive": scrive / scrivi / scrivo; 9 and 10 were on phrase words), 11 (doppio / doppia), 13 (tutto / tutti), 18 (punto / chiocciola / via), 27 (data / giorno / anno), 28 (gap on "tua": tua / tuo / tu), 29 (luogo / data / via), 35 (gap on "Oggi": Oggi / Ogni / Dove; the coordinator's text is kept), 41 (modulo / carta / firma), 44 (Sua / Suo / Lei), 47 (sposato / sposata / sposate), 52 (modulo / firma / carta), 55 (costa / costano), 58 (prefisso / via / data), 59 (virgola / punto / cognome), 66 (grammi / etto / chilo).
- gapcheck: 0 gaps on phrase words, 0 untaught options.
- Declined: nothing.

# Review r2: messaggi

Round-1 fixes checked: messaggi-69, 5, 53, 55, 44, 64 (wrong), 33, 68, 35 and the five english nulls are in and correct. messaggi-73 to 85 are fine. Still open: the note for infatti, and messaggi-38 (see below).

"The app fills" below means what WRITING.md's last section and `new-words.js` `fillChoices` do. When fewer than 2 options are forms written with a lemma somewhere, the app first fills from the lesson's own new forms (here mostly other connectors), then from random known forms. Every fix below uses forms the app keeps (checked against all unit files).

## Must fix

- **Lesson pero, word infatti**: the round-1 fix didn't land. The note now reads `"in fact, indeed: e infatti piove"`, cut at the second " = " by `_la-spesa-gen.mjs`. Fix the generator to split only at the first " = ", or set the JSON directly. Means: `"in fact, indeed: e infatti piove = and sure enough, it's raining"`.
- **messaggi-60**, "Passo il fine settimana a Lecce.": "la fine settimana" is accepted Italian (Treccani, Crusca; round 1 accepted it in messaggi-44), so wrong 1 and gap option "la" are correct. Fix: wrong 1 `"Passo lo fine settimana a Lecce."`, gap options `["il", "lo", "gli"]`.
- **messaggi-6**, "Piove, quindi non esco.": one choice comes from the lesson, and "Piove, allora non esco." is right. Fix: gap options `["quindi", "anche", "perché"]`.
- **messaggi-15**, "Fa caldo, quindi andiamo al mare.": same problem ("Fa caldo, allora andiamo al mare."). Fix: gap options `["quindi", "anche", "perché"]`.
- **messaggi-31**, "Lecce è bella, però fa caldo.": one choice comes from the pero lesson. "Lecce è bella, neanche fa caldo" (preverbal neanche needs no non), "se fa caldo" and "comunque fa caldo" are correct. Fix: gap options `["però", "per", "anche"]`.
- **messaggi-42**, "Non ho tempo, però ti chiamo stasera.": same problem ("comunque ti chiamo", "neanche ti chiamo", "invece ti chiamo" are correct). Fix: gap options `["però", "per", "anche"]`.
- **messaggi-36**, "Domani, cioè sabato, vado a Otranto.": one choice comes from the lesson, and "Domani, oppure sabato, vado a Otranto." is right. Fix: gap options `["cioè", "però", "se"]`.
- **messaggi-38**, "Comunque, ci vediamo domani!": "Comune" (the round-1 fix) isn't written anywhere, so both choices come from the pero lesson. "Però, ci vediamo domani!" and "Invece ci vediamo domani!" are right. Fix: gap options `["Comunque,", "Come,", "Quando,"]`.
- **messaggi-41**, "Se piove, restiamo a casa.": one choice comes from the lesson ("Però piove, restiamo a casa", "Infatti piove, ..." work in speech). Fix: gap options `["Se", "Si", "Cosa"]`.
- **messaggi-7**, "Ho una bella notizia!": "notizie" isn't written anywhere, so both choices come from una-cartolina's forms. "Ho una bella cartolina!" is right. Fix: gap `{ "index": 1, "options": ["una", "un", "uno"] }`.
- **messaggi-22**, "Che bella idea!": "idee" isn't written anywhere, so the app fills, and "Che bella sorpresa!" is right. Fix: gap `{ "index": 1, "options": ["bella", "bello", "belle"] }`.
- **messaggi-23**, "È una sorpresa per Giulia.": "sorpreso" isn't written anywhere, so the app fills. "È una idea per Giulia" (unelided) is borderline. Fix: gap `{ "index": 1, "options": ["una", "un", "uno"] }`.
- **messaggi-24**, "Sei sicura?": "sicuri" and "sicure" aren't written anywhere, so the app fills from the lesson. That brings "sicuro" ("Sei sicuro?", right to a man, as the otherGender line shows) or "sorpresa" ("Sei sorpresa?", right). Fix: gap `{ "index": 0, "options": ["Sei", "Hai", "Siete"] }`.
- **messaggi-49**, "Stiamo tutti bene.": one choice comes from the lesson, and "State tutti bene." is right. Fix: gap options `["Stiamo", "Stai", "Sta"]`.
- **messaggi-50**, "Ciao, come state?": "stare" isn't written anywhere, so the app fills. "Ciao, come stiamo?" is said, and the plain "Ciao, come ___?" also takes stai and sta. Fix:
  - text `"Ciao ragazzi, come state?"`
  - words `[["Ciao"], ["ragazzi,", "ragazzo"], ["come", "come"], ["state", "stare"]]`
  - literal `[["Hi"], ["guys,"], ["how"], ["you are"]]`, english null
  - wrong `["Ciao ragazzi, come stai?", "Ciao ragazzi, come sta voi?"]`
  - gap `{ "index": 3, "options": ["state", "stai", "stato"] }`
- **messaggi-56**, "Ciao a tutti! Come state?": same filler problem ("Come stiamo?"). Fix: gap options `["state", "stai", "stato"]` ("a tutti" rules out stai).
- **messaggi-54**, "Fammi sapere se vieni.": one choice comes from the lesson, and "Fammi sapere se risponde." is right. Fix: gap options `["vieni", "venire", "venuto"]`.
- **messaggi-59**, "Domani ho un esame.": "esami" isn't written anywhere, so both choices come from the lesson. "Domani ho un ospite" is right. Fix: gap `{ "index": 2, "options": ["un", "una", "uno"] }`.
- **messaggi-64**, "Stasera abbiamo un ospite.": "ospiti" isn't written anywhere, so the app fills, and "Stasera abbiamo un esame" is right. Fix: gap `{ "index": 2, "options": ["un", "uno", "il"] }`.

## Should fix

- **messaggi-vocale**: one short message passes several parts.
  - "Ciao Sara, tutto bene?" passes "greet her and ask how she is", "say how you are" ("bene" is found inside "tutto bene") and "say goodbye" ("ciao").
  - Part 1 accepts "ciao" alone, so the asking is never checked.
  - Fix: part 1 accept `["come stai", "come va", "tutto bene"]`; part 2 accept `["sto bene", "sto benissimo", "sto molto bene", "io bene"]`; part 5 accept `["ci sentiamo", "a presto", "un abbraccio", "a sabato"]`.
- **messaggi-67**, "Vieni a trovarmi a Lecce?": the gap is on the phrase's "a" (index 1), but the wrong versions and the point are the second "a". Fix: `"index": 3` (options unchanged).
- **messaggi-78**, "Organizzi tu la festa?": the english order gives "you You organise the party". Fix: `"english": null`.
- **messaggi-1**: "cartoline" isn't written anywhere, so both choices are random ("Scrivo una notizia a Nonna Rosa" is near-grammatical). Fix: gap `{ "index": 1, "options": ["una", "un", "uno"] }`.
- **messaggi-39**: "piovere" isn't written anywhere, so both choices are random connectors. Fix: gap options `["piove", "piovuto", "pioggia"]`.
- **messaggi-51**: "gruppi" isn't written anywhere, so both choices are random. Fix: gap `{ "index": 1, "options": ["nel", "nella", "in"] }`.
- **messaggi-61**: "mondi" isn't written anywhere, so both choices are random. Fix: gap `{ "index": 4, "options": ["più", "molto", "tanto"] }`.

## Verdict

not ready

## Writer's response (round 2)

- Generator fixed: the full infatti note is in.
- messaggi-60: first wrong now "lo fine settimana"; gap il / lo / gli.
- messaggi-6, 15, 31, 42, 36, 38, 41, 49, 54, 56: gap options changed exactly as proposed.
- messaggi-7, 23, 59: gap now on the article (una / un / uno; 59: un / una / uno).
- messaggi-22: gap now on "bella" (bella / bello / belle).
- messaggi-24: gap now on "Sei" (Sei / Hai / Siete).
- messaggi-64: gap now on "un" (un / uno / il).
- messaggi-50: now "Ciao ragazzi, come state?" with the proposed literal, wrongs and gap.
- messaggi-vocale (should): accept lists for parts 1, 2 and 5 changed as proposed.
- messaggi-67 (should): gap now on the second "a".
- messaggi-78 (should): english null.
- messaggi-1, 39, 51, 61 (should): gaps changed as proposed.
- Changed after gapcheck so no option is dropped: messaggi-10 (vero / vera), 16 (progetto / idea / sorpresa), 25 (gap on "Arrivo": arrivo / arrivato / arrivata), 35 (fatto / fare / faccio), 46 (Tanti / Tanto), 55 (gap on "per": per / da / di), 63 (gap on "Questo": questo / questa / queste), 70 (passato / passo / passa), 83 (sicuro / sicura).
- messaggi-53: now "Allora, ci sentiamo domani!" so the gap can sit on a taught word (Allora / Alla / Altro); wrongs "Allora, si sentiamo domani!" / "Allora, ci sentimo domani!".
- gapcheck: 0 untaught options. Two gaps stay on phrase words because those sentences have only phrase words and names (11 "Un abbraccio, Emma.", 52 "Ciao a tutti!").
- Declined: nothing.

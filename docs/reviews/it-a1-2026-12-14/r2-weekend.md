# Review r2: weekend

Round-1 fixes checked: weekend-40, story lines 5–6 and 11–12, question 3, weekend-7, 56 and 13 are in and correct. weekend-71, 72 and 74 are fine. Still open: weekend-27, weekend-73, 75 and 76 (gaps), and the extra task part (see below).

"The app fills" below means what WRITING.md's last section and `new-words.js` `fillChoices` do. When fewer than 2 options are forms written with a lemma somewhere (an option that is also in the sentence doesn't count), the app fills first from the lesson's own new forms. In this unit those are mostly other participles and adjectives, which often fit. Every fix below uses forms the app keeps (checked against all unit files).

## Must fix

- **weekend-10**, "Cosa hai fatto il fine settimana?": dictionaries give fine settimana as m. or f. (Treccani, Crusca: "il o la fine settimana"; round 1 accepted "Buona fine settimana" in messaggi-44). So wrong 1 "Cosa hai fatto la fine settimana?" and gap option "la" are correct. Fix: wrong 1 `"Cosa hai fatto lo fine settimana?"`, gap options `["il", "lo", "gli"]`.
- **weekend-2**, "Ieri ho mangiato il pesce.": one choice comes from the ieri lesson ("Stamattina ho mangiato il pesce" is right). Fix: gap `{ "index": 2, "options": ["mangiato", "mangio", "mangiare"] }`.
- **weekend-3**: "lavorata" isn't written anywhere, so the app fills, and "Ieri ho dormito / mangiato tutto il giorno" is right. Fix: gap options `["lavorato", "lavoro", "lavorare"]`.
- **weekend-4**: "dormire" isn't written anywhere, so the app fills, and "Ho mangiato / lavorato bene, grazie" is right. Fix: gap options `["dormito", "dormo", "dorme"]`.
- **weekend-6**: the app fills, and "Ieri ho fatto colazione al bar" is right. Fix: gap `{ "index": 2, "options": ["fatto", "fare", "faccio"] }`.
- **weekend-12**: "mangiati" isn't written anywhere, so the app fills, and "abbiamo fatto la pizza" is right. Fix: gap options `["mangiato", "mangiare", "mangiamo"]`.
- **weekend-18**: "scrivere" isn't written anywhere, so the app fills, and "Ho letto un messaggio a Giulia" is right. Fix: gap options `["scritto", "scrivo", "scrive"]`.
- **weekend-19**: "bere" isn't written anywhere, so the app fills, and "Ho preso / comprato un caffè al bar" is right. Fix: gap options `["bevuto", "bevo", "beve"]`.
- **weekend-20**: "comprare" isn't written anywhere, so the app fills, and "Ho preso / visto un regalo per Sara" is right. Fix: gap options `["comprato", "compro", "compra"]`.
- **weekend-21**: "visitare" isn't written anywhere, so the app fills, and "Abbiamo visto il museo" is right. Fix: gap options `["visitato", "visito", "visita"]`.
- **weekend-27**: "presa" (the round-1 fix) isn't written anywhere, so the app fills, and "Abbiamo comprato / visto un gelato" is right. Fix: gap options `["preso", "prendo", "prende"]`.
- **weekend-31**, "Ieri sera sono uscita con Sara.": "uscire" isn't written anywhere, so the app fills, and "sono andata / venuta / tornata / arrivata / stata con Sara" are right. Fix: gap options `["uscita", "esco", "esci"]`.
- **weekend-32**, "Luca è tornato a casa tardi.": "torna" isn't written anywhere, so the app fills, and "Luca è andato / arrivato / venuto a casa tardi" are right. Fix: gap options `["tornato", "tornata", "torno"]`.
- **weekend-73** (round-1 addition), "Luca è uscito con Marco.": "uscire" isn't written anywhere, so the app fills, and "Luca è andato / venuto / stato con Marco" are right. Fix: gap options `["uscito", "uscita", "esce"]`.
- **weekend-35**, "Sei mai stato in Sardegna?": "essere" isn't written anywhere and "sei" is in the sentence, so both choices are filled. "Sei mai andato / tornato / venuto in Sardegna?" are right. Fix: gap `{ "index": 0, "options": ["Sei", "Hai", "Ha"] }` (works for the otherGender line too).
- **weekend-39**, "Giulia è stata in vacanza in Sardegna.": "stati" isn't written anywhere, so the app fills, and "Giulia è andata / venuta in vacanza" is right. Fix: gap `{ "index": 1, "options": ["è", "ha", "sei"] }`.
- **weekend-42**, "Yuki è partita ieri, Ahmed è partito stamattina.": "partito" is in the sentence and "partite" isn't written anywhere, so both choices are filled. "Yuki è arrivata / venuta / tornata ieri" are right. Fix: gap `{ "index": 1, "options": ["è", "ha", "sono"] }`.
- **weekend-46**, "Ho dimenticato il costume a casa!": "costumi" isn't written anywhere, so both choices come from in-vacanza's nouns. "Ho dimenticato il souvenir a casa" is right. Fix: gap `{ "index": 2, "options": ["il", "la", "lo"] }`.
- **weekend-48**, "Oggi il cielo è azzurro.": "cieli" isn't written anywhere, so the app fills, and "il costume / il souvenir è azzurro" are right. Fix: gap `{ "index": 4, "options": ["azzurro", "azzurra", "azzurri"] }`.
- **weekend-54**, "Il cielo di Cagliari è sempre azzurro.": same problem ("Il costume di Cagliari è sempre azzurro"). Fix: gap `{ "index": 6, "options": ["azzurro", "azzurra", "azzurri"] }`.
- **weekend-49**, "Luca è in ferie.": "feria" isn't written anywhere, so the app fills, and "Luca è in campeggio / in tenda / in costume" are right. Fix: gap `{ "index": 2, "options": ["in", "a", "al"] }`.
- **weekend-50**, "Ho comprato un souvenir per Nonna Rosa.": "souvenirs" isn't written anywhere, so the app fills, and "un costume per Nonna Rosa" is right. Fix: gap `{ "index": 2, "options": ["un", "una", "uno"] }`.
- **weekend-59 and weekend-68** ("Ho perso il telefono in spiaggia!", "Purtroppo ho perso il portafoglio."): "perdere" and "persa" aren't written anywhere, so the app fills. "avuto" gives "Ho avuto il telefono in spiaggia", which is correct Italian. Fix both: gap options `["perso", "perdo", "perde"]`.
- **weekend-61**, "La spiaggia è stupenda!": "stupendi" isn't written anywhere, so the app fills, and "La spiaggia è fantastica!" is right. Fix: gap options `["stupenda", "stupendo", "fantastico"]`.
- **weekend-62**, "È stato un viaggio fantastico!": "fantastici" isn't written anywhere, and "un viaggio stupendo" is right. Fix: gap options `["fantastico", "fantastica", "stupenda"]`.
- **weekend-75** (round-1 addition), "Il mare è stupendo!": "Il mare è fantastico!" is right. Fix: gap options `["stupendo", "stupenda", "fantastica"]`.
- **weekend-76** (round-1 addition), "È stata una vacanza fantastica!": "una vacanza stupenda" is right. Fix: gap options `["fantastica", "fantastico", "stupendo"]`.

## Should fix

- **weekend-vacanza**: the part added in round 1 has the same `accept` list as "say something you did". `partsSaid` checks each part on its own, so one phrase passes both, and a second thing is never checked. Fix:
  - Prompt: `"A friend asks about your holiday in Sardinia. Say where you went and how you travelled, that you went for a swim and sunbathed, and that you had fun."`
  - Part 3: `{ "says": "say that you went for a swim", "accept": ["ho fatto il bagno", "abbiamo fatto il bagno", "ho nuotato", "abbiamo nuotato"] }`
  - Part 4: `{ "says": "say that you sunbathed", "accept": ["ho preso il sole", "abbiamo preso il sole"] }`
  - The model already fits.
- **weekend-45**: "dormita" and "dormire" aren't written anywhere, so both choices are random nouns and the agreement or infinitive contrast is lost. Fix: gap options `["dormito", "dormo", "dorme"]`.

## Verdict

not ready

## Writer's response (round 2)

- weekend-10: first wrong now "lo fine settimana"; gap il / lo / gli.
- weekend-2, 3, 4, 6, 12, 18, 19, 20, 21, 27, 31, 32, 73: gap options changed exactly as proposed.
- weekend-35: gap now on "Sei" (Sei / Hai / Ha).
- weekend-39 and 42: gap now on "è" (39: è / ha / sei; 42: è / ha / sono).
- weekend-46: gap now on "il" (il / la / lo).
- weekend-48 and 54: gap now on "azzurro" (azzurro / azzurra / azzurri).
- weekend-49: gap now on "in" (in / a / al).
- weekend-50: gap now on "un" (un / una / uno).
- weekend-59 and 68: perso / perdo / perde.
- weekend-61, 62, 75, 76: options changed as proposed.
- weekend-vacanza (should): prompt rewritten; the parts are now a swim and sunbathing, each with its own accept list.
- weekend-45 (should): gap options dormito / dormo / dorme.
- Changed after gapcheck so no option is dropped: weekend-7 (scorsa / scorso), 11 (scorso / scorsa), 22 (nuotato / nuoto), 38 (gap on "Al": al / alla / il), 43 (isola / mare / lago), 52 (gap on "in": in / a / di), 53 (gap on "e": e / è), 55 (nuovo / nuova), 57 (avuto / avete / hanno), 60 (piovuto / piove / pioggia), 70 (detto / dice / dico).
- gapcheck: 0 untaught options. Three gaps stay on phrase words because those sentences have only phrase words and names (37 "Buone vacanze, Sara!", 51 "Facciamo il bagno?", 66 "Ciao Emma, tutto bene?").
- Declined: nothing.

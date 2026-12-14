# Review r1: weekend

## Must fix

- **weekend-40**, "Quando sei tornata da Cagliari?", gap option "a": "Quando sei tornata a Cagliari?" (when did you go back to Cagliari?) is correct, so the gap has two right answers. Fix: options `["da", "di", "dal"]`.
- **weekend-storia, line 11**, "Ah, Emma! Va bene, ci vediamo domani a scuola.": Giulia lives and teaches in Roma, she is on the phone, and Emma is in Cagliari, so they can't meet at school tomorrow. Fix line 11: `"Ah, Emma! Va bene, a presto!"`, means `"Oh, Emma! All right, see you soon!"`, chunks `["va-bene", "a-presto"]`. Line 12: `"Ciao, Giulia!"`, means `"Bye, Giulia!"`, chunks `["ciao"]`.

## Should fix

- **weekend-storia, lines 5–6**: by unit 19 Emma has lived in Napoli, Genova, Venezia, Palermo, Bari and Catania, so "Domenica finalmente ho visto il mare!" contradicts her year. Fix line 5: `"Domenica finalmente ho nuotato nel mare! Ho preso l'autobus per la spiaggia del Poetto."`, means `"On Sunday I finally swam in the sea! I took the bus to Poetto beach."`. Line 6: `"Ho letto un libro e ho mangiato un gelato."`, means `"I read a book and had an ice cream."`. Question 1 still works.
- **weekend-storia, question 3**: "her homework" doesn't match the other options, which are actions. Fix options: `["do her homework", "read a book", "write a message to Giulia"]`.
- **weekend-vacanza**: the prompt asks for two things you did, but only one part checks for them. Fix: add the part `{ "says": "say another thing you did", "accept": ["ho fatto il bagno", "ho preso il sole", "ho nuotato", "ho visitato", "ho visto", "ho mangiato"] }`.
- **weekend-7**, wrong version "La scorsa settimana ho lavorata a Cagliari.": "La scorsa settimana" is correct Italian, so the version mixes a right variant with the real error and may teach that the word order is wrong. Fix: `"La settimana scorsa ho lavorata a Cagliari."`.
- **weekend-27**, gap option "prenduto" isn't a real word (gap options must be). Fix: options `["preso", "presa", "prendo"]`.
- **weekend-56**, wrong version "Siamo andati in campeggio su una isola.": "una isola" is only the unelided form, which some grammars accept, so it isn't clearly wrong. Fix: `"Siamo andati in campeggio su un isola."` (the classic missing apostrophe).
- **weekend-13**: the english order gives "This morning not I have made breakfast". Fix: `"english": [0, 2, 1, 3, 4]`, moved `["non"]`.
- **Forms taught but never used in a sentence**: andato and uscito appear only in otherGender; venuta, arrivato, stupendo and fantastica appear nowhere. Fixes:
  - sono-andata: `"Marco è andato al museo."`, means `"Marco went to the museum."`, wrong `["Marco ha andato al museo.", "Marco è andata al museo."]`, gap `["andato", "andata", "andare"]`.
  - sono-andata: `"Giulia è venuta alla festa."`, means `"Giulia came to the party."`, wrong `["Giulia ha venuta alla festa.", "Giulia è venuto alla festa."]`, gap `["venuta", "venuto", "venire"]`.
  - sono-andata: `"Luca è uscito con Marco."`, means `"Luca went out with Marco."`, wrong `["Luca ha uscito con Marco.", "Luca è uscita con Marco."]`, gap `["uscito", "uscita", "uscire"]`.
  - sono-andata: `"Il treno è arrivato in ritardo."` (chunk in-ritardo), means `"The train arrived late."`, wrong `["Il treno ha arrivato in ritardo.", "Il treno è arrivata in ritardo."]`, gap `["arrivato", "arrivata", "arriva"]`.
  - com-e-andata: `"Il mare è stupendo!"`, means `"The sea is gorgeous!"`, wrong `["Il mare è stupenda!", "La mare è stupendo!"]`, gap `["stupendo", "stupenda", "stupendi"]`.
  - com-e-andata: `"È stata una vacanza fantastica!"`, means `"It was a fantastic holiday!"`, wrong `["È stato una vacanza fantastica!", "È stata una vacanza fantastico!"]`, gap `["fantastica", "fantastico", "fantastiche"]`.

## Verdict

not ready

## Writer's response

- weekend-40: gap options now da / di / dal.
- Story lines 11–12: now "Ah, Emma! Va bene, a presto!" / "Ciao, Giulia!".
- Story lines 5–6: now "Domenica finalmente ho nuotato nel mare! ..." / "Ho letto un libro e ho mangiato un gelato."
- Story question 3: options are now actions ("do her homework", ...).
- weekend-vacanza: added the part "say another thing you did".
- weekend-7: second wrong now "La settimana scorsa ho lavorata a Cagliari."
- weekend-27: gap options now preso / presa / prendo.
- weekend-56: first wrong now "su un isola".
- weekend-13: english now [0,2,1,3,4], moved ["non"].
- Added weekend-71 (andato), 72 (venuta), 73 (uscito), 74 (arrivato, in-ritardo) in sono-andata, and weekend-75 (stupendo), 76 (fantastica) in com-e-andata.
- Declined: nothing.

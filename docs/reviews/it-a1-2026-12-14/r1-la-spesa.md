# Review r1: la-spesa

## Must fix

- **la-spesa-38**, "Ti do mezza mela.", gap on "do" with ["do", "dà", "dai"]: "Ti dà mezza mela." (he/she gives you half an apple, or Lei gives you) is correct Italian, so the gap has two right answers. Fix: text `"Io ti do mezza mela."` (words `[["Io","io"],["ti","tu"],["do","dare"],["mezza","mezzo"],["mela","mela"]]`, literal `[["I"],["to you"],["give"],["half"],["apple"]]`, english `[0,2,1,3,4]`, moved `["ti"]`), wrong `["Io ti dò mezza mela.", "Io te do mezza mela."]`, gap `{ "index": 2, "options": ["do", "dà", "dai"] }` (now only "do" agrees with "Io").

## Should fix

- **Lesson frutta-e-verdura, word zucchina**: standard Italian has a voiceless z in zucchina (as in zucca, zucchero); "dz" is the northern pronunciation. Fix means: `"courgette, zucchini (say tsook-KEE-na; plural zucchine)"`.
- **Lesson al-supermercato, word di**, and **la-spesa-68** "Abbiamo del miele e della marmellata?": the sentence uses partitive del/della, but the note only teaches dei/delle (unit 9 taught del/della as "of the"). Fix means: `"some: dei = di + i (dei biscotti); delle = di + le (delle mele); with a singular: del miele, della marmellata"`.
- **la-spesa-51**, gap options "latte", "acqua": both are grammatical ("un etto di latte"), wrong only because you don't weigh milk or water in etti. Fix: `{ "index": 4, "options": ["prosciutto", "prosciutti"] }` ("un etto di prosciutti" is wrong: a mass noun stays singular).
- **la-spesa-43, 45, 46**, shop gaps: "piscina", "banca", "biblioteca" are wrong only because the sentence becomes absurd (bread from the bank), and they can be ruled out without knowing the shop words. Use other shops, so the choice is a real mix-up. Fix: 43 `["panetteria", "macelleria", "edicola"]`; 45 `["macelleria", "libreria", "edicola"]`; 46 `["pasticceria", "farmacia", "edicola"]` (avoid panetteria in 46: many bakeries sell cakes).
- **la-spesa-16**, "Non mi piace la cipolla.": unit 4's phrase non-mi-piace fits exactly and gets no evidence here. Fix: chunks `["non-mi-piace"]`, words `[["Non"],["mi"],["piace"],["la","il"],["cipolla","cipolla"]]`.
- **la-spesa-1**, literal "On" for "Il" isn't word-for-word. Fix: literal `[["The"],["Saturday"],["Emma"],["does"],["the"],["shopping"]]`.
- **la-spesa-9**, literal glosses "alla" as "with", while la-spesa-10 and la-spesa-35 gloss "al" as "with the". Fix: literal chunk 3 `["with the"]`.
- **Forms taught but never used in a sentence**: maturo (only matura, maturi, mature appear), vendo. Fixes:
  - frutta-e-verdura: add `"Questo peperone non è maturo."`, means `"This pepper isn't ripe."`, wrong `["Questo peperone non è matura.", "Questo peperone è non maturo."]`, gap on "maturo" `["maturo", "matura", "maturi"]`.
  - i-negozi: add after la-spesa-53 `"Sì, vendo la mia bicicletta."`, means `"Yes, I'm selling my bike."`, wrong `["Sì, vendi la mia bicicletta.", "Sì, vendo mia bicicletta."]`, gap on "vendo" `["vendo", "vendi", "vende"]`.

## Verdict

not ready

## Writer's response

- la-spesa-38: changed to "Io ti do mezza mela." as proposed (literal, english, moved, wrongs, gap).
- zucchina: means now says tsook-KEE-na.
- di (al-supermercato): means now covers del miele, della marmellata.
- la-spesa-51: gap options now prosciutto / prosciutti.
- la-spesa-43, 45, 46: shop gaps now use other shops as proposed.
- la-spesa-16: now uses the phrase non-mi-piace (literal "I don't like / the / onion", english order restored).
- la-spesa-1: literal now "The / Saturday / ...".
- la-spesa-9: literal chunk now "with the".
- Added la-spesa-70 "Questo peperone non è maturo." (frutta-e-verdura) and la-spesa-71 "Sì, vendo la mia bicicletta." (i-negozi, after la-spesa-53).
- Declined: nothing.

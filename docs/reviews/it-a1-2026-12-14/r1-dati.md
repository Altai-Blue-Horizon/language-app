# Review r1: dati

## Must fix

- **dati-6**, "Yuki si scrive con la cappa.": letter names can be masculine as well as feminine (il kappa, un ics: dictionaries give them as m. or f.). So the wrong version "Yuki si scrive con il cappa." is acceptable Italian, and "il" is a second right answer in the gap. Fix: wrong `["Yuki si scrivi con la cappa.", "Yuki si scrive con lo cappa."]`, gap `{ "index": 2, "options": ["scrive", "scrivi", "scrivono"] }`.
- **dati-7**, wrong version "Alex si scrive con il ics.": acceptable for the same reason (un ics, il ics). Fix: `"Alex si scrive con lo ics."` (lo can't stand before a vowel).
- **dati-42**, "Compilo il modulo in italiano.", gap option "di": "Compilo il modulo di italiano." (I fill in the form for Italian, e.g. for the Italian course) is correct. Fix: options `["in", "a", "con"]`.

## Should fix

- **Lesson come-si-scrive (can-do "spell your name")**: only acca, cappa, ics, ipsilon, doppia vu and i lunga are taught. Without the other letter names (a, bi, ci, elle, esse...), nobody can spell Walsh letter by letter, and the task accepts "si scrive" instead of spelling. Fix (the plan stays unchanged): alfabeto means `"alphabet, 21 letters: a, bi, ci, di, e, effe, gi, acca, i, elle, emme, enne, o, pi, cu, erre, esse, ti, u, vu, zeta"`. Also tell the plan owner that the letter names are missing.
- **Lesson il-modulo, word compilare**, and **dati-52** "Compili il modulo in stampatello, per favore.": here "Compili" is the polite imperative, but the note implies "you fill in" (tu). Fix means: `"compilo = I fill in (a form); compili = you fill in; compila = he, she fills in. Compili il modulo! = please fill in the form (polite)"`.
- **dati-17**, "In ogni email c'è la chiocciola.": "email" here reads as an email message, while means says "email address". Fix text: `"In ogni indirizzo email c'è la chiocciola."`. Words: add `["indirizzo","indirizzo"]` before "email". Literal: `[["In"],["every"],["address"],["email"],["there is"],["the"],["@"]]`, english `[0,1,3,2,4,5,6]`, moved `["email"]`.
- **dati-19**, wrong version "Abito in primo piano.": grammatical, because "in primo piano" means "in the foreground". Fix: `"Abito a primo piano."`.
- **dati-34**, means "On New Year's Day we have a party.": a Capodanno party is on the night of 31 December. Fix means: `"At New Year we have a party."`. Capodanno means: `"New Year (the night of 31 December and 1 January): buon anno!"`.
- **dati-2**: "L'alfabeto" is one chunk, so the english order gives "Italian The alphabet has twenty-one letters". Fix: `"english": null`.
- **Forms taught but never used in a sentence**: secondo, terza, quarto, quinta, compila. Fixes (il-mio-indirizzo, il-modulo):
  - `"Abito al secondo piano."`, means `"I live on the second floor."`, wrong `["Abito al seconda piano.", "Abito al due piano."]`, gap `["secondo", "seconda", "due"]`.
  - `"È la terza strada a destra."`, means `"It's the third street on the right."`, wrong `["È il terzo strada a destra.", "È la tre strada a destra."]`, gap `["terza", "terzo", "tre"]`.
  - `"Sara abita al quarto piano."`, means `"Sara lives on the fourth floor."`, wrong `["Sara abita al quarta piano.", "Sara abita al quattro piano."]`, gap `["quarto", "quarta", "quattro"]`.
  - `"Domani è la quinta lezione del corso."`, means `"Tomorrow is the fifth lesson of the course."`, wrong `["Domani è la quinto lezione del corso.", "Domani è la cinque lezione del corso."]`, gap `["quinta", "quinto", "cinque"]`.
  - `"Emma compila il modulo in stampatello."`, means `"Emma fills in the form in block capitals."`, wrong `["Emma compili il modulo in stampatello.", "Emma compila la modulo in stampatello."]`, gap `["compila", "compili", "compilo"]`.

## Verdict

not ready

## Writer's response

- dati-6: wrongs now "si scrivi" / "con lo cappa"; gap scrive / scrivi / scrivono.
- dati-7: second wrong now "con lo ics".
- dati-42: gap options now in / a / con.
- alfabeto: means now lists the 21 letter names. Plan owner: the regular letter names are not taught as items, so spelling letter by letter stays out of the sentences.
- compilare: means now explains the polite "Compili il modulo!".
- dati-17: now "In ogni indirizzo email c'è la chiocciola." (literal, english, moved, wrongs updated).
- dati-19: second wrong now "Abito a primo piano."
- dati-34: means now "At New Year we have a party."; Capodanno means updated.
- dati-2: english now null.
- Added dati-69 (secondo), dati-70 (terza), dati-71 (quarto), dati-72 (quinta) in il-mio-indirizzo, and dati-73 (compila) in il-modulo.
- dati-35: the coordinator's version ("Oggi che giorno è?") is kept.
- Declined: nothing.

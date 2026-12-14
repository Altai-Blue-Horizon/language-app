# Review r1: messaggi

## Must fix

- **messaggi-69**, "Vengo a trovarti a luglio.": "di" + a month is correct Italian (di luglio = in July, as in "di luglio fa caldo"). So the wrong version "Vengo a trovarti di luglio." is right, and "di" is a second answer in the gap. "da luglio" (from July on) is borderline too. Fix: gap options `["a", "al", "alla"]`, wrong 2 `"Vengo trovarti a luglio."`.

## Should fix

- **messaggi-5**, gap option "Ieri,": wrong only because of its meaning, and it tests nothing about "allora". Fix: options `["Allora,", "Alla,", "Altro,"]`.
- **messaggi-38**, gap option "Ieri,": "Ieri, ci vediamo domani!" is only absurd. Fix: options `["Comunque,", "Comune,"]`.
- **messaggi-53**, wrong version "Ci sentiamo ieri!", and **messaggi-55**, wrong version "Buona fortuna per ieri!": absurd, not a learner's mistake. Fix: 53 `"Ci sentimo domani!"`; 55 `"Buon fortuna per domani!"`.
- **messaggi-44**, "Buon fine settimana!": "Buona fine settimana" is widely said and defensible as "have a good end of the week" (fine = end is feminine), so it's a weak wrong version and gap option. Fix: wrong 2 `"Buoni fine settimana!"`, gap options `["Buon", "Buono", "Buoni"]`.
- **messaggi-64**, wrong version "Stasera abbiamo una ospite.": ospite is also feminine, so this is only an unelided un'ospite. Fix: `"Stasera abbiamo uno ospite."`.
- **messaggi-33**, wrong version "Se vuole, vengo anche me.": "Se vuole" is correct (Lei), so only "me" is the error. Fix: `"Se vuoi, vengo anche me."`.
- **messaggi-68**, wrong version "Ricorda Yuki, il mio compagna di classe?": "Ricorda" is correct (Lei, or he/she). Keep one error. Fix: `"Ricordi Yuki, il mio compagna di classe?"`.
- **Lesson pero, word infatti**: "and that's why" isn't what infatti means; it confirms or explains what was just said. Fix means: `"in fact, indeed: e infatti piove = and sure enough, it's raining"`.
- **messaggi-6, 35, 37, 42, 48, 57**: the english order gives ungrammatical English ("so I go out not", "in fact not I have made breakfast", "Marco not comes", "I have Not time", "Marco answers not to the phone", "Why you answer not"). Fix: messaggi-35 `"english": [0, 1, 3, 2, 4, 5]`, moved `["non"]` ("I am hungry: in fact I have not made breakfast"). The other five: `"english": null`.
- **Forms taught but never used in a sentence**: speri, spera, pensi, pensa, resta, organizzi, organizza, invita, festeggi, festeggia, passa, ricorda; sicuro appears only in otherGender. Fixes:
  - una-cartolina: `"Speri di venire a Lecce?"`, means `"Are you hoping to come to Lecce?"`, wrong `["Speri venire a Lecce?", "Speri di venire in Lecce?"]`, gap on "di" `["di", "a", "per"]`.
  - una-cartolina: `"Nonna Rosa spera di vederti presto."`, means `"Nonna Rosa hopes to see you soon."`, wrong `["Nonna Rosa speri di vederti presto.", "Nonna Rosa spera vederti presto."]`, gap `["spera", "speri", "spero"]`.
  - una-cartolina: `"A cosa pensi?"`, means `"What are you thinking about?"`, wrong `["Di cosa pensi?", "A cosa pensa tu?"]`, gap on "A" `["A", "Di", "Da"]`.
  - una-cartolina: `"Emma pensa spesso a Dublino."`, means `"Emma often thinks of Dublin."`, wrong `["Emma pensi spesso a Dublino.", "Emma pensa spesso di Dublino."]`, gap `["pensa", "pensi", "penso"]`.
  - i-miei-progetti: `"Sara resta a casa stasera."`, means `"Sara is staying at home tonight."`, wrong `["Sara resti a casa stasera.", "Sara resta alla casa stasera."]`, gap `["resta", "resti", "resto"]`.
  - i-miei-progetti: `"Organizzi tu la festa?"`, means `"Are you organising the party?"`, wrong `["Organizzo tu la festa?", "Organizzi tu il festa?"]`, gap on "la" `["la", "il", "lo"]`.
  - i-miei-progetti: `"Marco organizza una festa al mare."`, means `"Marco is organising a party at the seaside."`, wrong `["Marco organizzi una festa al mare.", "Marco organizza un festa al mare."]`, gap `["organizza", "organizzi", "organizzo"]`.
  - i-miei-progetti: `"Giulia invita anche Ahmed."`, means `"Giulia is inviting Ahmed too."`, wrong `["Giulia inviti anche Ahmed.", "Giulia invita anche a Ahmed."]`, gap `["invita", "inviti", "invito"]`.
  - i-miei-progetti: `"Dove festeggi il compleanno?"`, means `"Where are you celebrating your birthday?"`, wrong `["Dove festeggi la compleanno?", "Dove festeggia tu il compleanno?"]`, gap on "il" `["il", "la", "lo"]`.
  - i-miei-progetti: `"Chiara festeggia il compleanno al mare."`, means `"Chiara is celebrating her birthday at the seaside."`, wrong `["Chiara festeggi il compleanno al mare.", "Chiara festeggia il compleanno alla mare."]`, gap `["festeggia", "festeggi", "festeggio"]`.
  - i-miei-progetti: `"Luca non è sicuro."`, means `"Luca isn't sure."`, wrong `["Luca non è sicura.", "Luca non ha sicuro."]`, gap `["sicuro", "sicura", "sicuri"]`.
  - una-bella-notizia: `"Sara passa il fine settimana a Lecce."`, means `"Sara is spending the weekend in Lecce."`, wrong `["Sara passi il fine settimana a Lecce.", "Sara passa il fine settimana in Lecce."]`, gap `["passa", "passi", "passo"]`.
  - una-bella-notizia: `"Marco ricorda bene la festa."`, means `"Marco remembers the party well."`, wrong `["Marco ricordi bene la festa.", "Marco ricorda bene il festa."]`, gap `["ricorda", "ricordi", "ricordo"]`.

## Verdict

not ready

## Writer's response

- messaggi-69: gap now on the second "a" with a / al / alla; second wrong now "Vengo trovarti a luglio."
- messaggi-5: gap options now Allora / Alla / Altro.
- messaggi-38: gap options now Comunque / Comune.
- messaggi-53: second wrong now "Ci sentimo domani!". The gap "domani / ieri" was absurd too, so it is now on "Ci" (Ci / Si / Mi).
- messaggi-55: second wrong now "Buon fortuna per domani!"
- messaggi-44: second wrong now "Buoni fine settimana!"; gap Buon / Buono / Buoni.
- messaggi-64: first wrong now "uno ospite".
- messaggi-33: second wrong now "Se vuoi, vengo anche me."
- messaggi-68: first wrong now "Ricordi Yuki, il mio compagna di classe?"
- infatti: means updated as proposed.
- messaggi-35: english now [0,1,3,2,4,5], moved ["non"]. messaggi-6, 37, 42, 48, 57: english now null.
- Added messaggi-73 to 76 (speri, spera, pensi, pensa) in una-cartolina, 77 to 83 (resta, organizzi, organizza, invita, festeggi, festeggia, sicuro) in i-miei-progetti, and 84 to 85 (passa, ricorda) in una-bella-notizia.
- Declined: nothing.

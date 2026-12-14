# Review r1: viaggio

## Must fix

- **viaggio-39**, "Arrivo in aeroporto alle sei.": the word "sei" has lemma "essere", but here it is the number six (viaggio-15 has it right). Fix: `["sei", "sei"]`.
- **viaggio-46**, literal chunk "They can" plus `english` [3,4,5,0,1,2] gives "Ahmed and Yuki They can come also" (subject twice). Fix: literal `[["can"], ["come"], ["also"], ["Ahmed"], ["and"], ["Yuki"]]`, english `[3, 4, 5, 0, 1, 2]` ("Ahmed and Yuki can come also").

## Should fix

- **viaggio-10**, "C'è un posto vicino alla finestra?": in this station/train lesson, a train window seat is "vicino al finestrino". "Finestra" is a window in a house or classroom, and "finestrino" is not in the plan. Fix: text `"C'è un posto libero sul prossimo treno?"`, means `"Is there a free seat on the next train?"`, words `[["C'è"],["un","uno"],["posto","posto"],["libero","libero"],["sul","su"],["prossimo","prossimo"],["treno","treno"]]`, literal `[["There is"],["a"],["seat"],["free"],["on the"],["next"],["train"]]`, english `[0,1,3,2,4,5,6]`, moved `["libero"]`, concepts `["c-e","question","adjective-after"]`, chunks `["c-e"]`, wrong `["C'è una posto libero sul prossimo treno?", "Ci sono un posto libero sul prossimo treno?"]`, gap `{ "index": 4, "options": ["sul", "sulla", "sullo"] }`.
- **viaggio-12**, `english` [0,4,1,2,3,5] gives "A return, ticket to Pisa, please" (stray comma, because the chunk "return," carries it). Fix: `"english": [0, 1, 2, 3, 4, 5]` ("A ticket to Pisa, return, please").
- **Forms taught but never used in a correct sentence**: ultima, prenota, incluso, lasci, lascia, dico, dici, chiedi, chiede, visita, antico, bellissimo. Fixes:
  - viaggio-7: `"Questa è la mia ultima settimana a Pisa."`, means `"This is my last week in Pisa."`, wrong `["Questa è la mia ultimo settimana a Pisa.", "Questa è mia ultima settimana a Pisa."]`, gap on "ultima" `["ultima", "ultimo", "ultime"]`. viaggio-8 keeps "l'ultimo".
  - viaggio-23: `"Il pranzo è incluso?"`, means `"Is lunch included?"`, wrong `["Il pranzo è inclusa?", "La pranzo è incluso?"]`, gap on "incluso" `["incluso", "inclusa", "inclusi"]`. "Inclusa" stays in viaggio-24 and the story.
  - Add one sentence for each other form: `"Luca prenota una camera doppia per Ahmed e Yuki."` (in-albergo); `"Lasci lo zaino in hotel?"` and `"Emma lascia la valigia alla stazione."` (il-bagaglio); `"Cosa dici? Prendiamo il treno delle nove?"`, `"Dico a Luca che il treno è in ritardo."`, `"Chiedi tu a che ora parte il treno?"` and `"Yuki chiede dov'è la fermata."` (mi-sa-dire); `"Ahmed visita il centro con Yuki."`, `"Il centro di Lucca è molto antico."` and `"Che bel posto! È bellissimo!"` (una-gita).
- **Lesson una-gita, word guida**: viaggio-73's wrong version "Il guida…" depends on knowing that guida is always feminine, and the note doesn't say so. Fix means: `"guide, a person (always la guida, even for a man); also a guidebook (say GWEE-da)"`.

## Verdict

not ready

## Writer's response

- viaggio-39: "sei" now has the lemma sei. (done)
- viaggio-46: literal "can / come / also / Ahmed / and / Yuki", english [3,4,5,0,1,2]. (done)
- viaggio-10: replaced with "C'è un posto libero sul prossimo treno?", as proposed. (done)
- viaggio-12: english is now [0,1,2,3,4,5]. (done)
- viaggio-7: now "Questa è la mia ultima settimana a Pisa." (done)
- viaggio-23: now "Il pranzo è incluso?" (done)
- Added the 10 proposed sentences as viaggio-75 to viaggio-84 (prenota, lasci, lascia, dici, dico, chiedi, chiede, visita, antico, bellissimo), each at the end of its lesson. (done)
- una-gita, word guida: means now says it is always la guida, even for a man. (done)
- Declined: none.

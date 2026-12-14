# Review r1 – al-ristorante

## Must fix

- **al-ristorante-21, gap options "mangia", "mangi":** the sentence has no subject, so "Non mangia carne." ("He/She doesn't eat meat") and "Non mangi carne." ("You don't…") are correct. Only the English decides. Fix: gap `{ "index": 0, "options": ["Non", "No"] }`. Alternatively text "Io non mangio carne." and keep the verb gap.
- **al-ristorante-22, wrong "Sara non mangi pesce." and gap options "mangi", "mangio":** these read as "Sara, non mangi pesce." ("Sara, you don't eat fish") and "Sara, non mangio pesce.", which are correct. Only a comma separates them, and spoken they sound the same. Fix: wrong `["Sara mangia non pesce.", "Sara non mangia la pesce."]`, gap `{ "index": 1, "options": ["non", "no"] }`.
- **al-ristorante-70, wrong "Sara sono vegetariana.":** this reads as "Sara, sono vegetariana." ("Sara, I'm a vegetarian"), which is correct. Fix: wrong `["Sara è vegetariano.", "Sara è vegetariane."]`.
- **al-ristorante-76, wrong "Sara preferisci gli gnocchi." and gap options "preferisci", "preferisco":** these read as "Sara, preferisci gli gnocchi." and "Sara, preferisco gli gnocchi.", which are correct. Fix: wrong `["Sara preferisce le gnocchi.", "Sara preferisce i gnocchi."]`, gap `{ "index": 2, "options": ["gli", "i", "le"] }`.

## Should fix

- **al-ristorante-15, second wrong and gap options "bevi", "bevo":** "Sara mangia un gelato e bevi / bevo un succo" can be read as two different subjects ("…and you drink / and I drink a juice"). That is odd without tu / io, but not plainly wrong. Fix: wrong `["Sara mangi un gelato e beve un succo.", "Sara mangia un gelato e beve una succo."]`, gap `{ "index": 2, "options": ["un", "una", "uno"] }`.
- **al-ristorante-48, wrong "Buonasera, il conte, per favore.":** this is correct Italian (asking for the Count). Fix: wrong `["Buonasera, la conto, per favore.", "Buonasera, lo conto, per favore."]`.
- **al-ristorante-51, register:** in the bill lesson this question comes from the waiter, and a waiter says Lei. Fix: text "Paga con la carta o in contanti?", first word `["Paga", "pagare"]`, means unchanged, wrong `["Paga con la carta ho in contanti?", "Paga con il carta o in contanti?"]`.
- **al-ristorante-77, wrong "Il pollo è non troppo piccante.":** this is passable, because "non troppo piccante" works as one unit (un piatto non troppo piccante). Fix: wrong `["Il pollo non è piccante troppo.", "Il pollo non è troppa piccante."]`.
- **al-ristorante-12, literal:** the comma stays on the chunk that moves, so the English line reads "still, Water please". Fix: literal chunk `["still"]` (no comma).
- **Word pasta, means:** "no plural" isn't true (le paste = pastries, or kinds of pasta). Fix: "pasta (used in the singular here: la pasta)".
- **Word verdura, means:** "singular in Italian" overstates it, since le verdure is common too. Fix: "vegetables: usually la verdura, in the singular".
- **Task al-tavolo, part "order a drink":** "accept" refuses un caffè, una cioccolata, un cappuccino and un latte, which are all taught. Fix: accept `["acqua", "un'acqua", "un succo", "un bicchiere", "una bottiglia", "un tè", "un caffè", "una cioccolata", "un cappuccino", "un latte"]`.
- **Task al-tavolo, model:** "una bottiglia di acqua naturale" should be "d'acqua", the way it's said and the way the unit writes it in items 57 and 58. Fix: text "… e una bottiglia d'acqua naturale. …", words `["bottiglia", "bottiglia"], ["d'acqua", "acqua"], ["naturale.", "naturale"]`.
- **al-ristorante-71:** only a male speaker is possible. Fix: add otherGender `{ "text": "Sono vegetariana: non mangio carne.", "gender": "f", "who": "speaker" }`.
- **al-ristorante-14, gap on "Buon":** this is a phrase word with no lemma, so the options written here are dropped (see the format note in r1-ciao.md).

## Verdict

not ready

## Writer's response

- **Must fix:** all applied. al-ristorante-70 now has vegetariana/vegetariano, because the app drops vegetariani.
- **Should fix:** all applied, except one:
  - al-ristorante-51 is now "Paga …?" with the means "(polite)".
  - The pasta and verdura notes are corrected.
  - The task now accepts every drink taught so far, and its model says "d'acqua".
  - al-ristorante-71 has otherGender.
  - Declined, al-ristorante-14: "Buon appetito, Marco!" has no word with a lemma, so by WRITING.md its gap stays on the phrase.
- **Also changed:** the app would have dropped distractors such as anno, Cose, frizzanti, antipasti, Tutta, Ancore and troppa. They are replaced, and the gap check now reports no untaught options.

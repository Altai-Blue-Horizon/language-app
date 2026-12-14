# Review r1 – al-bar

## Must fix

- **al-bar-24, wrong "Marco fai otto caffè." and gap options "fai", "faccio":** these read as "Marco, fai otto caffè!" ("Marco, make eight espressos!") and "Marco, faccio otto caffè." Both are natural at a bar and correct. Only a comma separates them, and spoken they sound the same. Fix: wrong `["Marco fa otto caffi.", "Marco fanno otto caffè."]`, options `["fa", "fanno"]`.
- **al-bar-45, wrong "Marco fai una torta.":** this reads as "Marco, fai una torta!" ("Marco, make a cake!"), which is correct. Fix: wrong `["Marco fa un torta.", "Marco fa uno torta."]`.
- **al-bar-52, wrong "Sara prendi un gelato." and gap options "prendi", "prendo":** these read as "Sara, prendi un gelato!" ("Sara, have an ice cream!") and "Sara, prendo un gelato.", which are correct. Fix: wrong `["Sara prende una gelato.", "Sara prende uno gelato."]`, gap `{ "index": 2, "options": ["un", "una", "uno"] }`.
- **al-bar-73, wrong "Oggi paghi Sara!" and gap option "paghi":** this reads as "Oggi paghi, Sara!" ("Today you pay, Sara!"), which is natural and correct. Fix: wrong `["Oggi pagha Sara!", "Oggi paga di Sara!"]`, options `["paga", "pagare"]`.
- **al-bar-42, gap option "di":** "Quanto costa un caffè di Napoli?" is correct ("How much is a Neapolitan coffee?"). Fix: options `["a", "in", "con"]`.

## Should fix

- **al-bar-33, al-bar-37, gap options "Fai", "Faccio":** the sentences have no subject. "Faccio quattordici euro" is what a shopkeeper says for "I'll make it fourteen euros" (Le faccio…), and "Fai quattordici euro" means "you make fourteen euros". Fix: al-bar-33 gap `{ "index": 2, "options": ["euro", "euri"] }`; al-bar-37 gap `{ "index": 2, "options": ["euro,", "euri,"] }`.
- **al-bar-62, wrong "Paga tu?" and gap option "Paga":** "Paga tu!" ("You pay!") is the correct imperative; only the question mark makes it wrong. Fix: wrong `["Pagi tu?", "Pago tu?"]`, options `["Paghi", "Pago"]`.
- **Phrase avere-fame, `about` (plan-words.json):** "Italian has hunger" is unclear. Fix: "Literally to have hunger: ho fame = I'm hungry; hai fame? = are you hungry?"
- **al-bar-68, literal:** the comma stays on the chunk that moves, so the English line reads "A hot, chocolate please". Fix: literal chunk `["hot"]` (no comma).
- **al-bar-6, al-bar-16, al-bar-71, gaps on phrase words ("favore", "favore", "bene,"):** these words have no lemma, so as I read the app it drops the options written here (see the format note in r1-ciao.md). In al-bar-6 and al-bar-16 the only other words with a lemma are acqua and vorrei, and a gap on vorrei without a subject brings back the problem of other persons also fitting. Fix: settle this together with the ciao note (whether gaps may sit on phrase words), not item by item.

## Verdict

not ready

## Writer's response

- **Must fix:** all applied.
  - al-bar-73: the gap moved to "Oggi" (Oggi/Di/Con), because the app drops "pagare".
- **Should fix:** applied, with these changes:
  - al-bar-33 and al-bar-37: the gaps are Fa/Di/Con instead of euro/euri, because the app drops euri.
  - al-bar-62, al-bar-68 and the avere-fame note are applied (the note through the unit's own phrase entry).
  - al-bar-6 and al-bar-16: the gaps moved to words with a lemma (Acqua / Vorrei).
  - al-bar-71 ("Va bene, grazie.") has no word with a lemma, so its gap stays on the phrase. Its choices are now bene/molto/di.
- **Also changed:** the app would have dropped distractors such as euri, panini, Ai, Cose, senso and freddi. They are replaced, and the gap check now reports no untaught options.

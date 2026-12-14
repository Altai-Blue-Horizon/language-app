# Review r2: la-spesa

Round-1 fixes checked: la-spesa-38, zucchina, 51, 43/45/46, 16, 1, 9 are in and correct; la-spesa-70 is fine. Still open or broken: the note for di, la-spesa-71, and la-spesa-51 (see below).

"The app fills" below means what WRITING.md's last section and `new-words.js` `fillChoices` do. When fewer than 2 options are forms written with a lemma somewhere, the app first fills from the lesson's own new forms, then from random known forms.

## Must fix

- **Lesson al-supermercato, word di**: the round-1 fix didn't land. The note now reads only `"some: dei"`, because `_la-spesa-gen.mjs` splits `MEANS` lines at every " = " and keeps the second piece. Fix the generator to split only at the first " = ", or set the JSON directly. Means: `"some: dei = di + i (dei biscotti); delle = di + le (delle mele); with a singular: del miele, della marmellata"`.
- **la-spesa-71**, "Sì, vendo la mia bicicletta.": two problems.
  - The wrong version "Sì, vendi la mia bicicletta." is correct Italian (imperative: "Yes, sell my bike").
  - Gap option "vende" is a second right answer ("Yes, he's selling my bike").
  - Fix: wrong `["Sì, vendo il mio bicicletta.", "Sì, vendo mia bicicletta."]`, gap `{ "index": 3, "options": ["mia", "mio", "mie"] }`.
- **la-spesa-51**, "Vorrei un etto di prosciutto.": "prosciutti" (the round-1 fix) isn't written anywhere, so the app fills both choices from i-negozi's forms. Those include "burro", and "un etto di burro" is right. Fix: gap `{ "index": 2, "options": ["etto", "etti", "fetta"] }`.
- **la-spesa-20**, "Stasera mangiamo pasta e fagioli.": "fagiolo" isn't written anywhere, so the app fills from frutta-e-verdura's forms. "pasta e funghi" is right, and so are several others (pasta e zucchina, pasta e basilico). Fix: gap `{ "index": 1, "options": ["mangiamo", "mangiare", "mangiato"] }`.
- **la-spesa-21**, "Vorrei una pizza con i funghi.": "fungo" and "fagiolo" aren't written anywhere, so the app fills from the lesson. "con i fagioli" is right. Fix: gap `{ "index": 4, "options": ["i", "gli", "il"] }`.
- **la-spesa-34**, "Vorrei un pezzo di torta.": "pezzi" isn't written anywhere, so one choice comes from un-chilo's forms. "un chilo di torta" and "un etto di torta" are right ("litro" is wrong only by sense). Fix: gap options `["pezzo", "etti", "grammi"]`.
- **la-spesa-39**, "Mi dai il sale, per favore?": "dare" isn't written anywhere, so one choice comes from un-chilo's forms. Those include "dà", and "Mi dà il sale, per favore?" (polite) is right. Fix: gap options `["dai", "do", "da"]`.
- **la-spesa-67**, "C'è qualche biscotto per Yuki?": only "biscotti" is kept, and the app fills from the lesson's forms. "C'è qualche cioccolato / marmellata / lista per Yuki?" are correct Italian. Fix: gap `{ "index": 1, "options": ["qualche", "dei", "delle"] }`.

## Should fix

- **la-spesa-38**: some grammars accept wrong version 1 "Io ti dò mezza mela." as a variant ("do, meno bene dò"). Fix: `"Io ti dai mezza mela."`.
- **la-spesa-55**: "dall'autobus" isn't written anywhere, so both choices are random shop words and the dell'/dall' contrast is lost. Fix: gap `{ "index": 4, "options": ["i", "gli", "le"] }` (matches wrong 2).

## Verdict

not ready

## Writer's response (round 2)

- Generator fixed: MEANS lines now split at the first " = " only, so the full di note is in.
- la-spesa-71: wrongs now "il mio bicicletta" / "mia bicicletta"; gap mia / mio / mie.
- la-spesa-51: gap now on "etto" (etto / etti / fetta).
- la-spesa-20: gap now on "mangiamo" (mangiamo / mangiare / mangiato).
- la-spesa-21: gap now on "i" (i / gli / il).
- la-spesa-34: gap options pezzo / etti / grammi.
- la-spesa-39: gap options dai / do / da.
- la-spesa-67: gap now on "qualche" (qualche / dei / delle).
- la-spesa-38 (should): first wrong now "Io ti dai mezza mela."
- la-spesa-55 (should): gap now on "i" (i / gli / le).
- Changed after gapcheck so no option is dropped: la-spesa-1 (gap on "Il": il / la / lo), 2 (mercato / piazza / città), 12 (costano / costa), 28 (chilo / litro / fetta), 30 (grammi / etto / chilo), 31 (mezzo / mezza), 32 (mezza / mezzo), 33 (litro / fetta / scatola), 35 (fetta / litro / pezzo), 36 (scatola / litro / pezzo), 40 (signora / signor), 53 (tua / tuo / tu).
- gapcheck: 0 untaught options. One gap is on a phrase word, la-spesa-66 "Basta così, grazie.": the sentence is all phrase words, so it stays as WRITING.md allows.
- Declined: nothing.

# Review r2 – al-ristorante

Round-1 fixes checked: applied, except al-ristorante-21, -22 and -70 below. On how the app fills gaps, see r2-ciao.md:
- a 2-option gap gets a random third option;
- an option that isn't taught yet or is already in the sentence is dropped;
- with 3 or more written distractors, the app uses the first 2 it can keep.

## Must fix

- **al-ristorante-4, gap:** the filler "Abbiamo", "Hanno" or "Hai" makes a correct question. Fix: options `["Avete", "Siete", "Sono"]`.
- **al-ristorante-5, gap:** "un" is already in the sentence, so it is dropped, and the filler "la" makes "per la persona". Fix: options `["una", "uno", "due"]`.
- **al-ristorante-6, gap:** the filler "euro" makes "per quattro euro", which is correct. Fix: options `["persone", "persona", "tavolo"]`.
- **al-ristorante-10, wrong "Cosa bevere?":** this is a correct infinitive question ("What to drink?"). Fix: `"Cosa bevo tu?"`
- **al-ristorante-21, gap:** "No" gives "No, mangio carne." (only a comma apart), and the filler "io" makes "Io mangio carne." Fix: options `["Non", "Di", "Con"]`.
- **al-ristorante-22, gap:** "Sara no, mangia pesce." is correct, and the filler "lei" makes "Sara, lei mangia pesce". Fix: options `["non", "di", "con"]`.
- **al-ristorante-28, gap:** "molta" is dropped, and the filler "qui", "anche" or "oggi" makes a correct sentence ("Sì, mi piace qui!"). Fix: options `["molto", "bene", "buono"]`.
- **al-ristorante-30, gap:** "mi" is already in the sentence, so it is dropped, and the filler "e" or "perché" makes a correct sentence. Fix: options `["ma", "di", "con"]`.
- **al-ristorante-34, gap:** the filler "piatti,", "patate," or "euro," makes a correct order. Fix: options `["pizze,", "pizza,", "piatto,"]`.
- **al-ristorante-37, gap:** the filler "pomodoro", "dolce" or "antipasto" makes a correct sentence. Fix: options `["uovo", "uova", "patata"]`.
- **al-ristorante-46, gap:** the filler "piatti" or "patate" makes a correct order. Fix: options `["zuppe", "zuppa", "patata"]`.
- **al-ristorante-53, gap:** the filler "Ma", "E", "Anche" or "Oggi" makes a correct sentence. Fix: options `["Tutti", "Tutto", "Molto"]`.
- **al-ristorante-63, gap:** the filler "piatti," makes "Due piatti, per favore." Fix: options `["bicchieri,", "bicchiere,", "bottiglia,"]`.
- **al-ristorante-70:** "Sara è vegetariano." reads as "Sara, è vegetariano." ("Sara, he's a vegetarian"). The 2-option gap also gets fillers such as "qui". Fix: wrong `["Sara è vegetariane.", "Sara è vegetariani."]`, gap `{ "index": 1, "options": ["è", "e", "a"] }`. Gender is still trained in -71 and -74.
- **al-ristorante-74, gap:** the filler "vegetariana" or "piccante" makes a correct sentence. Fix: options `["italiana", "italiano", "tedesco"]`.
- **al-ristorante-79, gap:** "mi" is already in the sentence, so it is dropped, and the filler "e" or "non" makes a correct sentence. Fix: options `["ma", "di", "con"]`.

## Should fix

- **al-ristorante-72, gap option "troppo":** "La pasta è troppo?" ("is the pasta too much?") can be defended. Fix: options `["piccante", "buono", "di"]`.
- **al-ristorante-73, al-ristorante-77, wrong "…piccante troppo":** putting troppo after the adjective is regional colloquial ("è buono troppo"). Fix: "È tropo piccante!" / "Il pollo non è tropo piccante."
- **al-ristorante-78, gap:** "le" is already in the sentence, so it is dropped and a filler is added. Fix: options `["gli", "i", "lo"]`.
- **al-ristorante-38, english:** "Not I like the eggs". Fix: english `[1,0,2,3]`, moved `["Non"]` (the course's convention, "I eat not meat").
- **Word ancora:** no stress hint. àncora (stressed AHN-) is "anchor". Fix: add "(say ahn-KOH-ra)".

## Verdict

not ready

## Writer's response (round 2)

- **Must fix:** all applied as proposed. Every gap now has at least 3 options, none already elsewhere in the sentence, all taught forms; check-unit `ok`.
- **Should fix:** the quick ones are applied (wrong versions, english/literal orders, prompts with English city names).
- **Not done:** phrase-note edits (stress hints for buonanotte, grazie-mille, mi-chiamo and others; ancora's note), left for time.
- **Changed from your fix:** al-ristorante-37 uses "patate" and al-ristorante-46 uses "piatto" instead of "patata", because "patata" isn't written anywhere with a lemma.

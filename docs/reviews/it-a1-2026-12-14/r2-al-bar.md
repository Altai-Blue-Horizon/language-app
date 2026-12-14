# Review r2 – al-bar

Round-1 fixes checked: applied, except al-bar-24, whose 2-option gap brings back the address reading through a filler. On how the app fills gaps, see r2-ciao.md:
- a 2-option gap gets a random third option;
- an option that isn't taught yet or is already in the sentence is dropped;
- with 3 or more written distractors, the app uses the first 2 it can keep.

"uno" and "te" are taught only in lessons 2 and 4, so the app drops them before then.

## Must fix

- **al-bar-1, -3, -4, -7, -9, -12, gap:** in lesson un-caffe "uno" is dropped, and the filler "il" makes "Marco fa il caffè." / "Vorrei il cappuccino." / "…e il caffè". Fix: options `["un", "una", "uno", "lo"]` for each. Lesson 1 shows una/lo, later una/uno.
- **al-bar-2, gap:** same ("Il caffè, per favore."). Fix: options `["Un", "Una", "Uno", "Lo"]`.
- **al-bar-5, gap:** "te," is dropped until lesson 4, and the fillers "caffè," "succo," "latte," make correct orders. Fix: options `["tè,", "te,", "cioccolata,", "scuola,"]`.
- **al-bar-8, gap:** the filler "La" makes "La cioccolata, per favore!" Fix: options `["Una", "Un", "Uno", "Il"]`.
- **al-bar-14, gap:** "il" is already in the sentence, so it is dropped, and the filler "una" makes "…e una cioccolata!" Fix: options `["la", "lo", "un"]`.
- **al-bar-15, gap:** the filler "Due," "Tre," etc. makes a correct order. Fix: options `["Uno,", "Un,", "Il,"]`.
- **al-bar-20, wrong and gap option "a":** "Siamo a quattro." is correct ("we're at four", in a count or score). Fix: wrong `["Siamo di quattro.", "Siamo quattro in."]`, options `["in", "di", "con"]`.
- **al-bar-21, gap:** "te," is dropped, and the filler "caffè," makes "Cinque caffè". Fix: options `["tè,", "te,", "succo,", "cioccolata,"]`.
- **al-bar-23:** same as al-bar-20. Fix: wrong `["Siamo di sette!", "Siamo in sete!"]`, options `["in", "di", "con"]`.
- **al-bar-24, gap:** a filler such as "vorrei", "facciamo" or "ecco" gives "Marco, vorrei otto caffè." Fix: options `["fa", "fanno", "lavora"]`.
- **al-bar-33, wrong "Fai quattordici euro.":** this is correct ("you make fourteen euros"). r1 said so about the gap, and it is now a wrong version. Fix: `"Fa quatordici euro."`
- **al-bar-55, gap:** "mi" is dropped, and the filler "te" makes "Per te un cappuccino". Fix: options `["me", "io", "tu"]`.
- **al-bar-56, gap:** "ti" is dropped, and the filler "me" makes "E per me?" Fix: options `["te", "tu", "io"]`.
- **al-bar-60, gap:** "ti" is dropped, and the filler "lui", "lei", "noi" or "voi" makes a correct sentence. Fix: options `["te", "tu", "io"]`.
- **al-bar-62, gap:** the filler "Prendi", "Sei" or "Paga" makes a correct sentence. Fix: options `["Paghi", "Pago", "Ho"]`.
- **al-bar-68, gap:** "caldi" is dropped, and the filler "fredda," makes a correct sentence. Fix: options `["calda,", "caldo,", "freddo,"]`.
- **al-bar-69, gap:** the filler "caldo" makes a correct sentence. Fix: options `["freddo", "fredda", "calda"]`.
- **al-bar-74, gap:** the filler "calda" makes a correct sentence. Fix: options `["fredda", "freddo", "caldo"]`.

## Should fix

- **al-bar-72, gap:** "caldi" is dropped (the fillers are mostly wrong). Fix: options `["caldo", "calda", "fredda"]`.
- **al-bar-16, al-bar-19, wrong "una acqua":** eliding una is usual but optional, so "una acqua" can be defended. Fix: "Vorrei uno acqua, per favore." / "Tre caffè e uno acqua, per favore."
- **al-bar-48, wrong "Ho fama.":** "avere fama" exists (to have a reputation). Fix: `"Ho la fame."`
- **al-bar-53, wrong "Caffè o te?":** this reads as "coffee or you?" Fix: `"Caffé o tè?"`
- **al-bar-55, al-bar-60, english:** the comma stays on the chunk that moves ("a cappuccino, For me thanks"). The Italian order is good English. Fix: english `[0,1,2,3,4]` and `[0,1,2,3,4,5,6]`, moved `[]`.
- **Task al-bancone, prompt:** "in Napoli" → "in Naples".

## Verdict

not ready

## Writer's response (round 2)

- **Must fix:** all applied as proposed. Every gap now has at least 3 options, none already elsewhere in the sentence, all taught forms; check-unit `ok`.
- **Should fix:** the quick ones are applied (wrong versions, english/literal orders, prompts with English city names).
- **Not done:** phrase-note edits (stress hints for buonanotte, grazie-mille, mi-chiamo and others; ancora's note), left for time.

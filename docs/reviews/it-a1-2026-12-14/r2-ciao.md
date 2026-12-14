# Review r2 – ciao

Round-1 fixes checked: all 27 must-fixes are applied. The ones still open are listed below, reached by a new route: how the app fills gaps.

**How the app plays a gap (public/js/study/new-words.js fillChoices, lesson.js fill, plan.js fits), not covered by gapcheck.mjs:**
(a) A gap on a phrase word (no lemma) is never played (`targetOf` is null), so lesson ciao's greeting gaps are harmless and no app change is needed.
(b) The app always shows the right answer plus 2 others. It keeps the written options in the order given, but only those that are a taught form of a known lemma, are already met, and are not already in the sentence. If fewer than 2 are kept, it adds random forms from the lesson and earlier lessons (same lemma included, e.g. sei for an è gap). A 2-option gap therefore always gets a random third option.
(c) With 3 or more written distractors, the app uses the first 2 it can keep. That lets a gap change once a later form is taught.

Address readings ("Marco, è italiana") and polite Lei are applied as the brief asks.

## Must fix

- **come-5, gap:** the app drops "Si," (not a taught form). From lesson 2 on, it adds known forms such as "no,", and "No, grazie." is correct. Fix: options `["Sì,", "Sono,", "E,"]`. The gap is not playable before lesson 2.
- **come-6, gap:** same problem: "Non," is dropped until lesson 3, and the filler "sì," makes "Sì, grazie." Fix: options `["No,", "Non,", "Sono,", "E,"]`.
- **ciao-u1-2, gap:** same problem ("No, prego." is correct). Fix: options `["Sì,", "Sono,", "E,"]`.
- **ciao-u1-9, gap:** with 2 options, a third comes from the lesson. It can be "sei", and "Marco, sei di Milano." is correct (r1's must-fix comes back). Fix: options `["è", "e", "a"]`.
- **ciao-u1-10, gap:** same. Fix: options `["è", "e", "a"]`.
- **dove-15:** "Marco è italiana." reads as "Marco, è italiana." ("Marco, she's Italian"). The 2-option gap also gets a filler such as "qui" ("Marco è qui."). Fix: text "Mi chiamo Marco, sono italiano.", means "My name is Marco, I'm Italian.", words `[["Mi"],["chiamo"],["Marco,"],["sono","essere"],["italiano","italiano"]]`, chunks `["mi-chiamo"]`, concepts `["gender"]`, literal `[["Myself"],["I call"],["Marco,"],["I am"],["Italian"]]`, english `[1,0,2,3,4]`, moved `["Mi"]`, wrong `["Mi chiamo Marco, sono italiana.", "Mi chiamo Marco, io italiano."]`, gap `{ "index": 4, "options": ["italiano", "italiana", "di"] }`. A capital-letter distractor ("Italiano") can't be used: the pack check compares wrong versions without case.
- **dove-14:** same ("Giulia, è italiano." / "Giulia è qui."). Fix: text "Mi chiamo Giulia, sono italiana.", means "My name is Giulia, I'm Italian.", words as dove-15 with Giulia and `["italiana","italiano"]`, wrong `["Mi chiamo Giulia, sono italiano.", "Mi chiamo Giulia, io italiana."]`, gap `{ "index": 4, "options": ["italiana", "italiano", "di"] }`.
- **ciao-u1-12, wrong and gap:** "Anna e Luigi è di Roma." reads as "Anna e Luigi, è di Roma." ("Anna and Luigi, he's from Rome"). Fix: wrong `["Anna e Luigi sei di Roma.", "Anna e Luigi sono da Roma."]`, options `["sono", "sei", "e"]`.
- **dove-19, gap:** "No abito a Roma" reads as "No, abito a Roma." (only a comma apart, as with r1's address readings). Fix: options `["Non", "Di", "Tu"]`.
- **ciao-u1-17, gap:** "di" is already in the sentence, so the app drops it and adds a filler. "e" or "io" make it correct ("…, e abito qui." / "…, io abito qui."). Fix: options `["ma", "a", "in"]`.
- **ciao-u1-20, gap:** "Emma è italiano/tedesco" reads as "Emma, è italiano" ("Emma, he's Italian"). Fix: gap `{ "index": 1, "options": ["è", "e", "a"] }`.
- **ciao-u1-24:** "Anna è tedesco, di Berlino." reads as "Anna, è tedesco…" ("Anna, he's German"). The 2-option gap also gets fillers such as "inglese," or "francese,", which are correct. Fix: text "Mi chiamo Anna, sono tedesca, di Berlino.", means "My name is Anna, I'm German, from Berlin.", words `[["Mi"],["chiamo"],["Anna,"],["sono","essere"],["tedesca,","tedesco"],["di","di"],["Berlino"]]`, chunks `["mi-chiamo"]`, concepts `["gender"]`, literal `[["Myself"],["I call"],["Anna,"],["I am"],["German,"],["from"],["Berlin"]]`, english `[1,0,2,3,4,5,6]`, moved `["Mi"]`, wrong `["Mi chiamo Anna, sono tedesco, di Berlino.", "Mi chiamo Anna, sono tedesca, da Berlino."]`, gap `{ "index": 4, "options": ["tedesca,", "tedesco,", "italiano,"] }`.
- **ciao-u1-25, gap:** the filler can be "francese", "tedesco" or "qui" ("Lui è francese." is correct). Fix: options `["spagnolo", "spagnola", "italiana"]`.
- **ciao-u1-26:** same as ciao-u1-24. Fix: text "Mi chiamo Carmen, sono spagnola, di Madrid.", built like ciao-u1-24, wrong `["Mi chiamo Carmen, sono spagnolo, di Madrid.", "Mi chiamo Carmen, sono spagnola, da Madrid."]`, gap `{ "index": 4, "options": ["spagnola,", "spagnolo,", "tedesco,"] }`.
- **ciao-u1-27, gap:** "Pierre è italiana" reads as "Pierre, è italiana." Fix: gap `{ "index": 1, "options": ["è", "e", "a"] }`.
- **come-2, wrong "Buono, grazie.":** this is a correct reply about food ("Com'è il caffè?" "Buono, grazie."), so it's a different but correct meaning. come-3 and ciao-u1-16 keep the bene/buono contrast. Fix: wrong `["Bena, grazie.", "Benne, grazie."]`.

## Should fix

- **chi-1, chi-5, gap:** in lesson mi-chiamo, sei and è aren't taught yet, so the app shows two of tu / e / sì / no. "Io e Marco." (Marco and me) is a valid short answer. Fix: options `["sono", "tu", "sì"]` for both. ciao-u1-7 keeps sono/sei/è.
- **ciao-u1-13, wrong "Dove Giulia abito?":** this reads as "Dove, Giulia, abito?" Fix: wrong `["Di dove abita Giulia?", "Dove è abita Giulia?"]`.
- **ciao-u1-28, ciao-u1-29, wrongs "No, sono non inglese, sono irlandese." / "Lui è non francese, è spagnolo.":** contrastive "non X" is defensible here (r1 treated "è non facile" the same way). Fix: wrong `"No, non sono inglesa, sono irlandese."` and `"Lui non sono francese, è spagnolo."`.
- **bene-3, wrong "Sto buono, grazie.":** "sto buono" means "I'm being good" (said of children), and is regional for "I'm fine". Fix: `"Sto bena, grazie."`
- **bene-5, english:** "Not there is bad" isn't English in any order. Fix: english `[1,0,2,3]`, moved `["Non"]`.
- **bene-15, literal:** "Thanks thousand" isn't English in any order. Fix: literal `[["Thanks"],["a thousand"],["Giulia"]]`, english `[1,0,2]`.
- **Phrase buonanotte:** no stress hint. Fix: add "Say bwo-na-NOT-teh."
- **Phrase grazie-mille:** add "mille: MEEL-leh, the final e spoken."
- **Phrase mi-chiamo:** "chi sounds like k" is wrong (chi alone is "kee"). Fix: "ch sounds like k: \"mee KYAH-mo\"."
- **Phrase cosi-cosi:** English speakers stress the first syllable. Fix: "Neither good nor bad. Stress on the end: koh-SEE koh-SEE."
- **Phrase piacere-mio:** add "Always mio, also for a woman: it goes with piacere." (bene-12's distractor is "Piacere mia").
- **Phrase ci-vediamo:** add "Say chee veh-DYAH-mo."
- **Word male:** add "two syllables: MAH-leh".
- **Task presentati, prompt:** "in a piazza in Roma" → "in a piazza in Rome".

## Verdict

not ready

## Writer's response (round 2)

- **Must fix:** all applied as proposed. Every gap now has at least 3 options, none already elsewhere in the sentence, all taught forms; check-unit `ok`.
- **Should fix:** the quick ones are applied (wrong versions, english/literal orders, prompts with English city names).
- **Not done:** phrase-note edits (stress hints for buonanotte, grazie-mille, mi-chiamo and others; ancora's note), left for time.
- **Kept:** come-5, come-6 and ciao-u1-2 take your options (Sono, / E,). gapcheck still flags them as untaught in lesson ciao. As you note, these gaps can't be played before lesson 2.

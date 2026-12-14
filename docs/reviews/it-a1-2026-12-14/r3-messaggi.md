# Review r3: messaggi

Round-2 fixes checked and correct:

- The infatti note.
- 60 (wrong version "lo fine settimana"; gap il / lo / gli).
- The gaps of 6, 15, 31, 42, 36, 38, 41, 7, 22, 23, 24, 49, 54, 56, 59 and 64.
- 50, now "Ciao ragazzi, come state?".
- The should fixes: the voice-message task, 67, 78, 1, 39, 51 and 61.

The gaps the writer changed after running gapcheck (10, 16, 25, 35, 46, 63, 70, 83) and the new 53 are fine.

Cross-unit: the postcard matches Emma's year. Her first lesson with Giulia was in Roma, and she was in Milano, Napoli and Firenze. In Cagliari she swam in the sea. Yuki is called a compagna, which matches the earlier units. Emma says tu to Giulia and to Sara. Nothing is unsafe for children.

## Must fix

(none)

## Should fix

- **Task messaggi-vocale**: part 5 accepts "a sabato", and that also passes part 3 ("sabato"). So a goodbye counts as the plan. Fix part 5 accept: `["ci sentiamo", "a presto", "un abbraccio"]`.
- **messaggi-55**, "Buona fortuna per domani!": the option "da" gives "Buona fortuna da domani!", which a native could read as a wish starting tomorrow (as in "Buon lavoro da domani!"). Fix: gap options `["per", "a", "di"]`.
- **Verb notes**: these notes leave the other forms unexplained, although SPEC asks for every form to be explained. Fix means:
  - sperare: `"spero = I hope; speri = you hope; spera = he, she hopes: spero di vederti presto"`
  - pensare: `"penso = I think; pensi = you think; pensa = he, she thinks; penso a te = I'm thinking of you"`
  - restare: `"resto = I stay; resti = you stay; resta = he, she stays: resto a casa"`
  - organizzare: `"organizzo = I organise; organizzi = you organise; organizza = he, she organises (say or-ga-NEED-dzo)"`
  - invitare: `"invito = I invite; inviti = you invite; invita = he, she invites"`
  - festeggiare: `"festeggio = I celebrate; festeggi = you celebrate; festeggia = he, she celebrates (say fes-TEJ-jo)"`
  - passare: `"passo = I pass (an exam), I spend (time); passi = you pass, spend; passa = he, she passes, spends: passo il weekend al mare"`
  - ricordare: `"ricordo = I remember; ricordi = you remember; ricorda = he, she remembers"`
- **Lesson una-bella-notizia, word importante**: "(one form)" is misleading, because the plural is importanti. Fix means: `"important (same for a man or a woman; plural importanti)"`.

## Verdict

ready

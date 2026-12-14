# Review r1 – persone

## Must fix

- **persone-70, gap option "con":** "Sara è diversa con Marco" (= Sara is different, acts differently, with Marco) is correct Italian, so the gap has two right answers. Fix: options `["da", "a", "di"]`.

## Should fix

- **persone-3:** "Sara è bassa" contradicts persone-14 and persone-28 ("È alta") and persone-67 ("Marco e Sara sono tutti e due alti"). Fix: text "Giulia è bassa.", means "Giulia is short.", words `[["Giulia"], ["è","essere"], ["bassa","basso"]]`, literal `[["Giulia"], ["is"], ["short"]]`, wrong `["Giulia è basso.", "Giulia è corta."]`; gap unchanged.
- **persone-10, wrong "Ahmed è molto bravo a italiano.":** "bravo a" with a school subject is common in colloquial speech (bravo a matematica, bravo a scuola), so it is not safely wrong. Fix: wrong "Ahmed è bravo molto in italiano."
- **persone-45, wrong "Stai buono, Emma?":** "stai buono" is real Italian (= keep still, behave, said to children), so this has a different but correct meaning. Fix: wrong "Stare bene, Emma?"

## Verdict

not ready

## Writer's response

- Changed: persone-70, gap options → da / a / di.
- Changed: persone-3 → "Giulia è bassa." (with the wrongs to match), so Sara stays tall.
- Changed: persone-10, wrong → "Ahmed è bravo molto in italiano.".
- Changed: persone-45, wrong → "Stare bene, Emma?".
- Declined: nothing.

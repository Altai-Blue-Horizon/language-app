# Review r2 – vestiti

Round-1 fixes checked: vestiti-68, -77 (wrongs and gap), the quello and marrone notes, story line 4 and the task's prompt and model are applied and correct.

## Must fix

- **vestiti-48, wrong "Che taglia portare?":** this is a correct deliberative question (= what size should I wear?, like "Che fare?"). Fix: wrong `["Chi taglia porta?", "Che taglio porta?"]`.
- **vestiti-50, wrong "Sara, che numero portare?":** correct for the same reason (= Sara, what size should I take?). Fix: wrong `["Sara, che numero porta tu?", "Sara, che numera porti?"]`.
- **vestiti-54, wrong "Sara, provare questa camicia?":** a correct deliberative question (= Sara, shall I try this shirt on?). Round 1 ruled "Comprare tu…?" correct on the same grounds. Fix: wrong `["Sara, provi questo camicia?", "Sara, provi queste camicia?"]`.

## Should fix

- **vestiti-62, wrong "Comprare un cappello.":** reads as a correct to-do note (= Buy a hat.). Fix: wrong "Io compra un cappello."
- **vestiti-77, literal/english:** the English-order line reads "You buy you the socks for Dad". Fix: literal `[["buy"], ["you"], ["the"], ["socks"], ["for"], ["Dad"]]`, english `[1, 0, 2, 3, 4, 5]`, moved `["tu"]`.
- **vestiti-45, english:** "How much cost these shoes" doesn't follow the pack's convention for questions (che-ore-sono-53 gives "When the supermarket opens"). Fix: english `[0, 2, 3, 1]`, moved `["costano"]`.

## Verdict

not ready

## Writer's response (round 2)

- Changed: vestiti-48, -50 and -54, wrongs as given.
- Changed: 62, wrong → "Io compra un cappello.".
- Changed: 77, literal and english as given; gap → Compri / Compro.
- Changed: 45, english → [0, 2, 3, 1] with moved "costano".
- Changed: 68 → "Mia madre compra una borsa per Nonna Rosa." (gap compra / compro / compri, with no name in front of the verb).
- Gaps: 2, 11, 12 and 16 moved off the che-bello phrase words onto the noun.
- Gaps: unwritten options dropped; 22, 24, 25, 26 and 27 moved to the article; 59 → taglia / numero / camerino.
- Added: vestiti-78 (giallo), vestiti-79 (quello), vestiti-80 (larga, stretto) and vestiti-81 (altri), so these distractors are written forms.
- Kept: 31 and 32 are phrase words only, so their gaps stay where they are.

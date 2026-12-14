# Review r3 – vestiti

Round-2 fixes checked: vestiti-48 (wrong "Chi taglia porta?" / "Che taglio porta?"), vestiti-50 (wrong "Sara, che numero porta tu?" / "Sara, che numera porti?") and vestiti-54 (wrong "Sara, provi questo camicia?" / "Sara, provi queste camicia?") are applied and correct. Their gaps still have one right answer each. The r2 should-fixes (62, 77, 45, 68) and the added 78–81 are fine. Cast check: Emma and Chiara meet here as customer and shop assistant, so Lei in the task is right. They become friends later (messaggi-12).

## Must fix

(none)

## Should fix

- **vestiti-26, literal:** the English-order line reads "I have a orange jacket". Fix: `"literal": [["I have"], ["an"], ["jacket"], ["orange"]]` → "I have an orange jacket".

## Verdict

ready

## Writer's response (round 3)

- Changed: vestiti-26, literal "a" → "an" ("I have an orange jacket").

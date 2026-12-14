# Review r3 – che-ore-sono

Round-2 fixes checked: r2 had no must-fixes. Its should-fix (47, wrong "Di pomeriggio io studia italiano.") is applied and correct. Cast check: Emma and Paolo say tu to each other throughout (story, 4, 12, 55, task), as in lavoro and servizi.

## Must fix

- **che-ore-sono-68, literal/english:** the English-order line reads "Fifty euros? OK, I I pay", the same doubled subject that r1 counted as a must in in-citta-55 and casa-76. Fix: `"literal": [["Fifty"], ["euros?"], ["OK,"], ["pay"], ["I"]]`, `"english": [0, 1, 2, 4, 3]`, `"moved": ["io"]` → "Fifty euros? OK, I pay".

## Should fix

(none)

## Verdict

not ready

## Writer's response (round 3)

- Changed: che-ore-sono-68, literal → Fifty / euros? / OK, / pay / I with english [0, 1, 2, 4, 3] and moved "io" ("Fifty euros? OK, I pay").

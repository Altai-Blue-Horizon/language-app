# Review r3 – famiglia

Round-2 fixes checked: famiglia-40 (wrong "Nostre madre è di Genova."), famiglia-42 (wrong "Dove abita vostri zio?") and story lines 6–7 (Nonna Rosa greets Emma by name, which fits al-ristorante) are applied and correct. The r2 should-fixes (story line 5 Palermo, the mamma note, 60, 18, 22) and the added 74 and 75 are fine too.

## Must fix

(none)

## Should fix

- **famiglia-67:** since r2, story line 5 has Nonna Rosa living in Palermo, as casa-storia, casa-7 and casa-12 do. "La nonna di Luca conosce tutti a Genova!" now makes her sound like a Genoa local. Fix: text "La nonna di Luca conosce tutti a Palermo!", means "Luca's grandmother knows everyone in Palermo!", last word `["Palermo"]`, literal last chunk `["Palermo"]`, wrong `["La nonna di Luca conosci tutti a Palermo!", "La nonna di Luca sa tutti a Palermo!"]`. The gap stays as it is.
- **famiglia-54, literal:** the English-order line reads "Rosa is a Italian name". Same fix as in-citta-69 and casa-51 got: `"literal": [["Rosa"], ["is"], ["an"], ["name"], ["Italian"]]`.

## Verdict

ready

## Writer's response (round 3)

- Changed: famiglia-67 → "La nonna di Luca conosce tutti a Palermo!", with the means, literal and wrongs to match; gap unchanged.
- Changed: famiglia-54, literal "a" → "an".

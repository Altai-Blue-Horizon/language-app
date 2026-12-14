# Review r1 – casa

## Must fix

- casa-7 — `english` order gives "Granny Rosa of the house has a garden". Fix: `"english": [0, 1, 2, 3, 4, 5, 6, 7]` → "the house of Grandma Rosa has a garden" (with "Grandma" as in the Should fix below)
- casa-15 — `english` order gives "to me it pleases Granny Rosa the garden of". Fix: use one chunk for the phrase, as al-ristorante does: `"literal": [["I like"], ["the"], ["garden"], ["of"], ["Grandma"], ["Rosa"]], "english": [0, 1, 2, 3, 4, 5]` → "I like the garden of Grandma Rosa"
- casa-74 — wrong version "Entro a casa e metto la chiave sul tavolo." is widely used in colloquial Italian, especially in the south (and this unit is set in Palermo), so it is not clearly wrong. Fix: replace it with "Entro in casa e metto il chiave sul tavolo."
- casa-76 — `english` order gives "you you come in also". Fix: `"literal": [["come in"], ["too"], ["you"]], "english": [2, 0, 1]` → "you come in too"

## Should fix

- casa-26 — wrong version "fuora" is an old or popular Tuscan form, not a real learner mistake. Fix: replace it with "Il cane è fuori, in il giardino."
- casa-51 — English shows "here there is a interesting ad". Fix: `"literal": [["here"], ["there is"], ["an"], ["ad"], ["interesting"]]`
- casa-61 — the comma sits on "bright,", so the English reads "a bright, room not noisy". Fix: `"literal": [["I look for"], ["a"], ["room,"], ["bright"], ["not"], ["noisy"]], "english": [0, 1, 3, 2, 4, 5]` → "I look for a bright room, not noisy"
- casa-76 — "Entra" is also the imperative the lesson teaches ("entra! = come in!"), so "Entra anche tu!" is correct and only the "?" makes the distractor wrong. Fix: `"wrong": ["Entrare anche tu?", "Entro anche tu?"]`, `"gap": { "index": 0, "options": ["Entri", "Entrare", "Entro"] }`
- casa-storia, question 1 — "What is on the sofa?" is unclear, because at the end Pippo is no longer on the sofa. Fix: "What is on the sofa at first?"
- casa-7, casa-12, casa-15, casa-43, casa-60, casa-75 — "Nonna" is glossed "Granny" here but "Grandma" in famiglia, persone, vestiti, servizi, weekend and messaggi. Fix: change the literal chunk "Granny" to "Grandma" in each.

## Verdict

not ready

## Writer's response

- casa-7: changed english to [0…7] ("the house of Grandma Rosa has a garden").
- casa-15: changed literal to "I like | the | garden | of | Grandma | Rosa", english in order.
- casa-74: replaced the wrong version "Entro a casa…" with "Entro in casa e metto il chiave sul tavolo.".
- casa-76: changed literal to "come in | too | you" (english [2, 0, 1]), wrong versions to "Entrare anche tu?" / "Entro anche tu?", gap to Entri / Entrare / Entro.
- casa-26: replaced "fuora" with "Il cane è fuori, in il giardino.".
- casa-51: changed literal "a" to "an".
- casa-61: moved the comma to "room,", english [0, 1, 3, 2, 4, 5].
- casa-storia: question 1 now says "What is on the sofa at first?"; line 5 means now says "Grandma's".
- casa-7, 12, 15, 43, 60, 75: changed literal "Granny" to "Grandma".
- Declined: nothing.

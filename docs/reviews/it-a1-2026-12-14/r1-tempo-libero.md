# Review r1 – tempo-libero

## Must fix

- tempo-libero-14 — `english` order gives "the Verona team of is very strong". Fix: `"english": [0, 1, 2, 3, 4, 5, 6]` → "the team of Verona is very strong"
- tempo-libero-72 — `english` order gives "I I can to come also". Fix: `"literal": [["can"], ["come"], ["too"], ["I"]], "english": [3, 0, 1, 2]` → "I can come too"
- tempo-libero-78 — `english` order gives "of course, I I come also". Fix: `"literal": [["of course,"], ["come"], ["too"], ["I"]], "english": [0, 3, 1, 2]` → "of course, I come too"
- tempo-libero-85 — `english` order gives "I can, not tonight I must to do the homework". Fix: `"literal": [["tonight,"], ["not"], ["I can"], ["I have"], ["to do"], ["the"], ["homework"]], "english": [2, 1, 0, 3, 4, 5, 6]` → "I can not tonight, I have to do the homework"

## Should fix

- tempo-libero-1, tempo-libero-2, tempo-libero-17, tempo-libero-55 — "to you | it pleases" gives "to you it pleases the sport", unlike al-ristorante ("Do you like | the | cheese"). Fix: tempo-libero-1 `"literal": [["do you like"], ["the"], ["sport"]], "english": [0, 1, 2]`; tempo-libero-2 `"literal": [["I like"], ["the"], ["football"]], "english": [0, 1, 2]`; tempo-libero-17 `"literal": [["do you like"], ["the"], ["music"]], "english": [0, 1, 2]`; tempo-libero-55 `"literal": [["I like"], ["the"], ["comics"]], "english": [0, 1, 2]`
- tempo-libero-74, 75, 79, 80, 82, 84 — the infinitive after a modal is glossed "to …", which gives "I must to work" and "you can to come". Other units use the bare verb (viaggio-52 "must leave", scuola-42 "can speak"). Fix (english unchanged): tempo-libero-74 `"literal": [["I'm sorry,"], ["I have"], ["to work"]]`; tempo-libero-75 `"literal": [["not"], ["you can"], ["come?"], ["what a pity"]]`; tempo-libero-79 `"literal": [["Luca"], ["has"], ["to work"], ["Saturday"]]`; tempo-libero-80 `"literal": [["you have"], ["to come back"], ["to"], ["home"], ["at the"], ["ten"]]`; tempo-libero-82 `"literal": [["Ahmed"], ["not"], ["can"], ["come"], ["tonight"]]`; tempo-libero-84 `"literal": [["you can"], ["come"], ["at the"], ["eight"]]`
- tempo-libero-66 — Italians say "sul giornale" for something printed in a newspaper, so "nel giornale" sounds foreign. The English also shows "a interesting". Fix: text "Nel libro c'è una storia interessante.", `"words": [["Nel", "in"], ["libro", "libro"], ["c'è"], ["una", "uno"], ["storia", "storia"], ["interessante", "interessante"]]`, `"literal": [["in the"], ["book"], ["there is"], ["an"], ["story"], ["interesting"]]`, `"wrong": ["Nella libro c'è una storia interessante.", "Nel libro c'è un storia interessante."]` (gap unchanged), and `means` "There's an interesting story in the book."
- tempo-libero-storia — the scene jumps: just after talking about the pool, Emma says "Ecco la mia canzone preferita!" as if they were already at the concert, and two Emma lines follow each other. Fix: insert before that line `{ "who": "Yuki", "text": "Sono le nove! Ecco il concerto!", "means": "It's nine o'clock! Here's the concert!", "words": [["Sono", "essere"], ["le", "il"], ["nove!", "nove"], ["Ecco", "ecco"], ["il", "il"], ["concerto!", "concerto"]] }` (the story then has 14 lines)
- tempo-libero-31, tempo-libero-46 — "Nonna" is glossed "Granny" here but "Grandma" in famiglia, persone and other units. Fix: change the literal chunk "Granny" to "Grandma"

## Verdict

not ready

## Writer's response

- tempo-libero-14: changed english to [0…6].
- tempo-libero-72, 78: changed literal to "can | come | too | I" and "of course, | come | too | I", as proposed.
- tempo-libero-85: changed literal and english as proposed ("I can not tonight, I have to do the homework").
- tempo-libero-1, 2, 17, 55: changed literal to one "do you like" / "I like" chunk, english [0, 1, 2].
- tempo-libero-74, 75, 79, 80, 82, 84: changed literals to "have to …" / bare infinitive after a modal, as proposed.
- tempo-libero-66: changed to "Nel libro c'è una storia interessante." with the new words, literal, wrong versions and means (giornale is still taught in 53 and 54).
- tempo-libero-storia: inserted Yuki's line "Sono le nove! Ecco il concerto!" before Emma's "Ecco la mia canzone preferita!" (14 lines now).
- tempo-libero-31, 46: changed literal "Granny" to "Grandma".
- Declined: nothing.

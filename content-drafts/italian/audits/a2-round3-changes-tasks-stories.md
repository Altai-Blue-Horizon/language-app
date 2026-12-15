# MUST
mar-14 :: g :: trovo/dormo/arrivo/trovato ## "Non arriva la crema solare" is correct Italian ("the sun cream isn't arriving")
Task com-ero-da-piccolo, part "say what is different now": the commonest word is missing ("Ora abito in città" fails). Add: ora
Task dal-dottore-per-te, part "say what hurts or what you have": "Mi fa molto male la testa" fails. Add: mi fa molto male | mi fanno molto male | mi fa tanto male | ho mal
Task dal-dottore-per-te, part "say since when": "da sabato", "da martedì", "da due ore" fail. Add: martedì | mercoledì | giovedì | venerdì | sabato | ore | mesi | stanotte
Task dal-dottore-per-te, part "say how you feel": "Non mi sento molto bene" and "Sono molto stanca" fail. Add: non mi sento | mi sento | non sto | stanco | stanca
Task un-regalo-per-un-amico, part "say why it's good": "È molto utile" and "È un regalo interessante" fail, and the model passes only because "e originale" is read as "è originale". Add: utile | originale | pratico | pratica | interessante | bello | bella | perfetto | perfetta
Task in-negozio-con-un-problema, part "say what you bought": "Questa giacca l'ho comprata ieri" and "Ho preso questa giacca" fail. Add: l'ho comprata | ho preso | l'ho presa
Task cosa-ne-pensi-del-film, part "talk about an actor or a character": Add: protagonista | il protagonista | la protagonista | gli attori

# SHOULD
reg-25 :: w :: Grazie di tutto, signore Conti! | Grazie di tuto, signora Conti! ## "Grazie a tutto" is odd in meaning rather than clearly wrong grammar
pen-26 :: g :: siamo/abbiamo/stati/avere ## "Non essere sempre d'accordo" is also a correct tu imperative
pen-36 :: g :: falso/falsi/severe/falsa ## "È vero o noioso?" is grammatical and possible
Task com-ero-da-piccolo, part "say what you often did": add: suonavo | disegnavo | correvo | nuotavo | aiutavo | studiavo | in estate
Task racconta-cosa-e-successo, part "say what you were doing": add: camminavo | lavoravo | facevo | giocavo | studiavo | parlavo
Task racconta-cosa-e-successo, part "say what happened": add: è caduto | è caduta | si è rotto | si è rotta | ho ricevuto
Task racconta-cosa-e-successo, part "say how it ended": add: ha trovato | le ho trovate | l'ho trovato | l'ho trovata | tutto bene
Task aiuta-un-amico-in-cucina, part "give a warning": remove "bolle"; "Quando l'acqua bolle" is an instruction and would pass as a warning. Add: scotta | bollente | caldissima
Task aiuta-un-amico-in-cucina, part "give a second step": add: dopo | cuoci | taglia
Task aiuta-un-amico-in-cucina, part "say when to taste or that it's ready": add: prova | è cotto | sono pronti | sono pronte
Task aiuta-un-amico-in-cucina, model: the tomatoes are cut but never used, and the tasting comes as an afterthought. Replace the last sentence "Poi assaggia." with "Poi mescola la pasta con i pomodori e assaggia!"
Task un-regalo-per-un-amico, part "suggest a present": add: prendiamo | le prendiamo | regaliamo | un'idea
Task un-regalo-per-un-amico, part "ask what your friend thinks": add: cosa pensi | che pensi | sei d'accordo
Task quale-casa, part "say where they are": add: nel centro | fuori città | il centro | la periferia
Task quale-casa, part "say why": add: grande | piccolo | piccola | bello | bella | caro | cara
Task quale-casa, part "say which one you choose": add: mi piace di più
Task in-negozio-con-un-problema, part "explain the problem": add: ha un buco | un buco | è troppo grande | non funziona | manca
Task racconta-la-vacanza, part "say what the hotel or room was like": "Il nostro albergo era bello" and "La stanza era piccola" fail. Add: albergo era | hotel era | stanza era | camera era | c'erano | aveva
Task racconta-la-vacanza, part "tell one problem": add: ho dimenticato | brutto tempo | faceva freddo | rumore | rumorosa | rumoroso
Task come-arrivo-da-te, part "name a place on the way": add: farmacia | parco | museo | ristorante | posta | via | strada | negozio
Task come-arrivo-da-te, part "say what you're doing or where you are": add: sono qui | sono alla
Task parla-di-te-al-colloquio, part "say what you can do or what you're like": add: bravo | brava | gentile | mi piace lavorare
Task parla-di-te-al-colloquio, part "say what you studied": add: laurea | diploma
Task i-tuoi-progetti, part "say where you'll go or live": add: andremo | andrò a | vivremo | abiteremo
Task i-tuoi-progetti, part "say what you'll do": add: faremo | visiteremo | vedremo | leggerò | mangerò
Task i-tuoi-progetti, part "make a promise": add: ti manderò | ti telefonerò | ti porterò
Task un-invito-per-te, part "give a reason": "Ho un altro impegno" and "È il compleanno di mia madre" fail. Add: impegno | compleanno | lavorare | perché
Task cosa-ne-pensi-del-film, part "ask your friend's opinion": add: l'hai vista | ti piacciono
Task cosa-ne-pensi-del-film, model: "E tu, che film hai visto? Qual è la tua opinione?" doesn't hang together (an opinion of which film?). Replace with "E tu, l'hai vista? Qual è la tua opinione?"
Story La foto di Nonna Rosa: "In matematica avevo sempre quattro!" -> "In matematica prendevo sempre quattro!" (prendere un voto, taught in this unit); English: "In maths I always got four out of ten!", and Emma's next line "Four! And what did you do after school?" (English learners don't know the Italian scale)
Story La borsa di Emma: "Sì, è lei! Grazie mille!" -> "Sì, è la mia! Grazie mille!" = "Yes, that's mine! Thank you so much!" ("è lei" for a bag is jokey)
Story Persi a Venezia: "Va bene, siamo persi." -> "Va bene, ci siamo persi." (the normal way to say it; "siamo persi" can also mean "we're done for"); the title can stay
Story Il colloquio di Emma: "I bambini vogliono una persona paziente!" -> "Con i bambini ci vuole una persona paziente!" = "With children you need a patient person!"
Story Il colloquio di Emma: "sono di lingua madre inglese" -> "sono madrelingua inglese" (more usual)
Story La volpe e il panino: "Com'è silenzioso!" -> "Che silenzio!" (the natural exclamation); English unchanged

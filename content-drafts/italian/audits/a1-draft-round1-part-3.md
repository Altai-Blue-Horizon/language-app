# Findings, part 3 (scuola, servizi, la-spesa, dati, weekend, messaggi)

Story of unit ciao: not in this file, so not reviewed here.

## Must fix

### scuola
- scuola-25: gap option "Chiudere" is also right ("Chiudere la porta, per favore" is the normal wording of a notice). Options: Chiudi / Chiude / Arrivare / Tornare
- a1n-17: wrong version "In classe siete noi in quattordici." is scrambled nonsense. Replace with: In classe siamo in quatordici.
- a1n-150: wrong version "Guardano, nevica!" is correct Italian ("They're looking, it's snowing"). Replace with: Guardate, è nevica!
- a1n-151: wrong version `Come si dice gato" in inglese?` has a broken quotation mark. Replace with: Come si dici "gatto" in inglese?
- a1n-153: wrong version "Più lento piano, per favore!" is scrambled nonsense. Replace with: Più piana, per favore!
- a1n-161: word for word "cucina = kitchen" is the wrong sense here. Replace with: cooking
- a1n-162: wrong version "Al nord è freddo fa, al sud fa caldo." is scrambled nonsense. Replace with: Al nord fanno freddo, al sud fa caldo.

### servizi
- a1n-176: wrong version "Perché corre tu? Cos'è successo?" is scrambled. Replace with: Perché corri? Cos'ha successo?
- a1n-184: wrong version "Prende io una medicina per il mal di testa." is scrambled. Replace with: Prendo una medicina per la mal di testa.

### la-spesa
- la-spesa-61: gap option "Per" is also right ("Per colazione mangio pane e marmellata"). Options: A / In / Al / Su
- a1n-86: wrong version "Cosa c'è dentro alla la scatola?" is scrambled. Replace with: Cosa ci sono dentro la scatola?
- a1n-183: word for word "dà = you give" is wrong. Replace with: gives
- a1n-187: wrong version "Un chilo delle pesche di, per favore." is scrambled. Replace with: Un chilo pesche, per favore.
- a1n-195: wrong version "Quanto ne vuoi Lei, un etto?" is scrambled. Replace with: Quanto ne vuole, un etti?
- a1n-196: wrong version "Nient'altro, grazie. Quanto costano?" is correct Italian, and natural after buying several things. Replace with: Nient'altro, grazie. Quanto costare?
- a1n-197: word for word "sei = you are" is wrong (opens at six). Replace with: six
- a1n-203: "poca farina" means "not much flour", not "a little flour" (un po' di farina). Change the English to: I don't put much flour in the cake.

### dati
- a1n-219: wrong version "A Pasqua torna io a casa." is scrambled. Replace with: A Pasqua torno a la casa.
- SPEAKING dati, "spell your surname": "il mio cognome" passes an answer that spells nothing ("Il mio cognome è Walsh"), and "con l'" is not a whole word, so it may never match "con l'acca". Replace the list with: si scrive | con la | con l'acca | senza acca | acca | cappa | doppia | i lunga | ipsilon | ics | comincia con

### weekend
- a1n-231: wrong version "L'altro ieri ho veduto io Giulia." is not wrong: "veduto" is a real participle of vedere. Replace with: L'altro ieri ho vedere Giulia.
- a1n-244: word for word "Com'è = what is he, she, it like" is the wrong sense. Replace with: how has (then: gone | the | match)
- a1n-154: word for word "L'Irlanda = L'Irlanda" is not translated. Replace with: the Ireland (as in a1n-156, "the Egypt")
- a1n-242: both wrong versions are correct Italian ("Nel negozio vende loro i souvenir" = he sells them the souvenirs; "Nel negozio vendo i souvenir" = I sell the souvenirs). Replace with: Nel negozio vendono gli souvenir. ~ Nel negozio vendeno i souvenir.
- SPEAKING weekend, "say how you travelled": "ho preso" is passed by "ho preso il sole", so a learner who never says how they travelled passes. "A piedi" makes no sense for Sardinia. Replace the list with: in aereo | in treno | in nave | in traghetto | in macchina | in auto | in autobus | in barca | in bicicletta | l'aereo | il treno | la nave

### messaggi
- messaggi-27: gap option "in" is also right ("Resti in casa stasera?"). Options: a / al / alla / di
- messaggi-53: gap option "Quindi," is also right for "So,". Options: Allora, / Alla, / Perché, / Altro,
- a1n-246: gap option "per" is also right ("Un abbraccio per tutti!"). Options: a / in / di / da
- a1n-246: word for word "a = at", "tutti = all" give the wrong sense. Replace with: a hug | to | everyone
- a1n-251: gap option "quindi" is also right ("It's raining, so I've got my umbrella"). Options: infatti / però / se / oppure
- a1n-178: wrong version "Arriva io fra poco, non ti preoccupare!" is scrambled. Replace with: Arrivo fra poco, non te preoccupare!
- a1n-253: wrong version "Non beve io il caffè, neanche la mattina." is scrambled. Replace with: No bevo il caffè, neanche la mattina.
- a1n-257: wrong version "Quando arriva tu? Fammi sapere!" is scrambled. Replace with: Quando arrivare? Fammi sapere!
- a1n-261: wrong version "Complimenti, parla tu molto bene!" is scrambled. Replace with: Complimenti, parli molto buono!

## Should fix

### scuola
- a1n-117: wrong version "Chiudi la finestra, sono freddo." is grammatical with another meaning ("I'm a cold person"). Replace with: Chiudi la finestra, ho fredda.
- a1n-121: wrong version "Il corso cominci a settembre." is a possible subjunctive ("let the course start"). Replace with: La corso comincia a settembre.
- a1n-150: word for word "Guardate = look at": there is no object here. Replace with: look (all of you)
- a1n-158: word for word "china" needs a capital. Replace with: China
- a1n-159: word for word has "the" twice (in the | the United States). Replace the last with: United States
- a1n-163: wrong version "Il sole venga da est e va a ovest." is a subjunctive no beginner would write. Replace with: Il sole vene da est e va a ovest.
- SPEAKING scuola: the prompt says "Greet the teacher" but no part checks it. Add a part "greet the teacher": buongiorno | buon giorno | buonasera | salve | piacere
- SPEAKING scuola, "where you're from": misses other countries ("vengo dalla Scozia", "sono americana") and "vivo a". Replace the list with: sono di | vengo | abito | vivo | in irlanda | dall'irlanda | sono irlandese | sono inglese | sono scozzese | sono americano | sono americana | sono australiano
- SPEAKING scuola, "more slowly": misses good answers. Replace the list with: più piano | più lentamente | più lento | lentamente | parlare piano | parli piano
- SPEAKING scuola, "how to say pen": replace the list with: come si dice | come dico | come si chiama

### servizi
- a1n-37: word for word "alle = to the" is the wrong sense for a time. Replace with: at the
- a1n-173: word for word "hello? (on the phone)?" has a doubled question mark. Replace with: hello? (on the phone)
- a1n-184: the English "I take medicine for a headache" is stiff. Replace with: I'm taking some medicine for my headache.
- SPEAKING servizi: the prompt says "say what was in it", which needs the imperfect (c'era, c'erano), not known yet; the part and the model use the present. Change the prompt to: say what's in it
- SPEAKING servizi, "can't find your bag": replace the list with: non trovo la mia borsa | non trovo la borsa | non trovo più la borsa | la mia borsa | ho perso la borsa | dov'è la borsa
- SPEAKING servizi, "what is in it": "il mio telefono", "le chiavi" and "i documenti" add little; a learner's "documenti" or "libro" with another article fails. Replace the list with: portafoglio | cellulare | telefono | passaporto | soldi | chiavi | documenti | libro | occhiali | carta | ombrello | biglietto
- SPEAKING servizi, "lost property office": replace the list with: oggetti smarriti | dov'è l'ufficio | dove è l'ufficio | cerco l'ufficio

### la-spesa
- a1n-185: word for word "ancora = still": after non it is "yet". Replace with: yet
- a1n-204: word for word "Prendi = you take": it is a command. Replace with: take
- SPEAKING la-spesa, "a kilo of oranges": misses the very common "un chilo d'arance"; "un chilo di arance" is already covered by "chilo di arance". Replace the list with: chilo di arance | chilo d'arance | kilo di arance | kg di arance
- SPEAKING la-spesa, "half a kilo of strawberries": replace the list with: mezzo chilo di fragole | mezzo kilo di fragole | mezzo kg di fragole
- SPEAKING la-spesa, "that's all": replace the list with: nient'altro | niente altro | basta | è tutto | va bene così | sono a posto
- SPEAKING la-spesa, "how much it is": replace the list with: quanto costa | quanto costano | quanto pago | quant'è | quanto è | quanto viene | quanto fa | quanto devo | quanto le devo

### dati
- dati-28: gap option "compleanno" is too close: "data di compleanno" is widely said for a date of birth. Options: nascita / firma / giorno / lezione
- a1n-208: word for word has "the" twice (with | the the letter h). Replace with: with | the letter h
- a1n-212: word for word "a | the letter w". Replace the last with: w
- a1n-213: word for word "the | the letter j". Replace the last with: j
- a1n-221: word for word "what's the date? what day is it" gives two meanings. Replace with: what day is it | tomorrow
- SPEAKING dati, "when and where you were born": replace the list with: sono nato | sono nata | data di nascita | luogo di nascita | il mio compleanno
- SPEAKING dati, "address": misses "abito in piazza ...", "vivo a ...". Replace the list with: via | piazza | indirizzo | abito a | abito in | vivo a | vivo in

### weekend
- GRAMMAR LINE (perfect): "-are verbs end in -ato, -ire verbs in -ito" is too absolute (fare: fatto is in this very lesson; venire: venuto, dire: detto come soon). Replace with: ho + mangiato = I ate. Most -are verbs end in -ato, many -ire verbs in -ito: ho dormito. Some are special: fare, ho fatto.
- GRAMMAR LINE (essere-perfect): "take essere" and "the ending agrees" are jargon for children. Replace with: andare, venire and tornare go with essere (sono, sei, è), not with ho. The ending matches the person: Luca è andato, Emma è andata.
- a1n-171: the English "my card's code" is not natural. Replace with: I've forgotten the PIN for my card!
- a1n-242: word for word "vendono = sell". Replace with: they sell
- SPEAKING weekend, "where you went": misses the "we" forms. Replace the list with: sono andato | sono andata | sono stato | sono stata | siamo andati | siamo andate | siamo stati | siamo state
- SPEAKING weekend, "went for a swim": misses "un bagno". Replace the list with: fatto il bagno | fatto un bagno | nuotato
- SPEAKING weekend, "sunbathed": replace the list with: preso il sole | preso tanto sole | preso molto sole
- SPEAKING weekend, "had fun": "mi sono divertito/a" is already covered by "divertito/a", and the "we" forms are missing. Replace the list with: divertito | divertita | divertiti | divertite | mi è piaciuto | mi è piaciuta | è stato bello | è stata bella | è stato fantastico | è stata fantastica

### messaggi
- messaggi-38: gap option "Allora," is too close ("Allora, ci vediamo domani!" is the usual way to wind up a chat, as English "Anyway, ..."). Options: Comunque, / Quando, / Come, / Perché,
- a1n-254: word for word "È = is" lacks the subject. Replace with: it is
- SPEAKING messaggi, "ask how she is": replace the list with: come stai | come va | tutto bene | stai bene | tutto a posto
- SPEAKING messaggi, "say how you are": misses "bene, grazie", "anch'io bene", and every answer that isn't "well". Replace the list with: sto bene | sto benissimo | sto molto bene | io bene | bene grazie | anch'io bene | tutto bene | non sto bene | sto male | così così | sono stanco | sono stanca
- SPEAKING messaggi, "plan for Saturday": misses "faccio una festa", "andiamo al mare". Replace the list with: sabato | organizzo | festeggio | invito | vado | faccio | facciamo | andiamo
- SPEAKING messaggi, "let you know if she's coming": "se vieni" is already covered by "vieni". Replace the list with: fammi sapere | vieni | vuoi venire | puoi venire
- SPEAKING messaggi, "say goodbye": misses the commonest closings. Replace the list with: ci sentiamo | ci vediamo | a presto | a sabato | a dopo | a domani | un abbraccio | un bacio | baci | arrivederci | buona giornata | buona serata

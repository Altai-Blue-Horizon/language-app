# Audit of the Italian plan, 14 Dec 2026

What was opened: Enti A2 and B1, CILS B1, Genova, Firenze, Milton, NVdB, CV chapter 3 (8 fetches, read through a tool that returns a digest; CV came only up to p. 76, Enti up to the grammar tables).
Not opened: CILS A2, PLIDA, RLD, CV p. 76 onward. Points on those rest on expert knowledge and are marked "to check".

## 1. research.md

Right as it stands: the vocabulary table (all nine figures), De Mauro's bands and coverage (2,000 = 86%, 3,000 = +6%, 2,500 high-availability), *futuro* absent from Enti and from the CILS B1 list, *imperfetto* at A2, *congiuntivo presente* B1 in Genova and Firenze, *trapassato* B1 in Firenze, the CV rows on telling a story (p. 62-64).

### Must fix
1. Row "*congiuntivo imperfetto*, second conditional": "B1 in Genova only" is true of the *congiuntivo imperfetto* only; Genova has the second conditional at B2 and only the first type at B1. -> "*congiuntivo imperfetto*: B1 in Genova, B2 in Firenze and CILS; second conditional: B2 in Genova".
2. Row *trapassato prossimo*: Genova is left out, and it says B2. -> "B1 in Firenze; B2 in Genova and CILS". So three of the four do not ask for it at B1 (Enti B1 doesn't list it): say it is our choice.
3. Row "polite conditional": Firenze and CILS are left out. -> "A2 in Firenze (whole present conditional) and Genova (modal verbs); fixed forms (*vorrei*) in Enti A2 and B1; present conditional in CILS B1".
4. "Everything Enti and CILS require at a level is inside it" is not shown anywhere. -> Add a small table (requirement -> unit), or write "we aimed to include".
5. "Above the *Profilo* at B1": the only figure quoted is for B2 (about 2,078). -> "about the size of the *Profilo* at B2 (about 2,078 words); no B1 figure was found".
6. Items are compared with words. Counted by dictionary form, A1 has 798 words + 147 phrases and A2 adds 469 words + 65 phrases: 1,267 words (1,479 with phrases) at the end of A2, not 1,550. -> "about 1,270 words and 210 phrases at the end of A2: below the French figure (1,650)".

### Should fix
1. Row passive: "to recognise only, at B2 in CILS" -> "B2 in Genova (to understand), Firenze and CILS".
2. *Condizionale passato* has no row. -> "B1 in Genova, B2 in Firenze: left out"; B1 unit 10 (*ha detto che sarebbe venuto*) must then avoid it.
3. Gerund beyond *stare* + gerund has no row, yet B1 unit 1 teaches it. -> "gerund for while/by: B2 in Genova; B1 here, common verbs only".
4. Row *futuro anteriore*: -> "B1 in Firenze and Genova".
5. Row reported speech: Enti B1 confirmed (*Ha detto che viene alle 3*, present after past); not found in Genova's B1 list (to check). -> "Enti B1: *ha detto che* + indicative".
6. Row imperative: -> "informal *tu* A1 in Genova; with pronouns A2 in Genova; A2 in Firenze; B1 in CILS".
7. Row *stare* + gerund: add "in none of Firenze's levels".
8. Row comparatives: CILS B1 asks for comparative and superlative: correct; add "absent from Enti A2".
9. CILS vocabulary: -> "understand texts made of the basic vocabulary plus up to 5% common words" (the page gives that 5%; the split "fundamental and high-availability" for own use was not seen in this reading, to check).
10. De Mauro: add that his own text says "about 7,000 words" while the bands add up to about 7,500, and that the remaining 8% of text is covered by about 28,000 other words.
11. Milton: say that the Greek figures are means of small groups (19, 12 and 17 adults at A1, A2, B1) and the English ones ranges; "words" here means of the 5,000 commonest lemmas.
12. CV table omits whole scales: addressing an audience (A2: a short rehearsed presentation, B1: a prepared one, p. 66), public announcements (p. 64-65), creative writing (A2 diary entries, p. 67), putting a case (p. 64). -> one new row "Present and write freely".
13. "A1: about 1,550 by the end of A2 ... 2,150 to 2,200" -> the true counts are 1,576 (A2) and 2,137 (B1 as planned).

## 2. a1-changes.md

Checked: `measure.mjs` gives exactly the table (1,012; 480; 381; 262; 6). Also right: 100 lessons, 1,572 sentences, 865 words, 147 phrases, 4 words with a full gap, 302 two-choice sentences, 435 nouns with an article, 2 pictures, no lesson with a concept, the six items without a sentence of 3 to 9 words. Every single-word picture idea checked is an A1 word. No "yes" in the can-do table is false; three are too generous (below).

### Must fix
1. Section 2, *scuola*: "the instruction to one friend comes only as *ripeti, scrivi, apri*" is false. -> "comes as *ripeti, scrivi, apri, chiudi, rispondi* (scuola), *gira* (in-citta) and in phrases (*scusa, fammi sapere*), never explained as a pattern".
2. Can-do "Recognise signs": *entrata* is missing too, and no A2 unit teaches *entrata, spingere, tirare*. -> "no *vietato, entrata, uscita, spingere, tirare*; A2 units 8 and 9 teach *uscita* and *vietato* only"; add *entrata* to the two small additions.

### Should fix
1. "Show that one understands someone's problem: yes" rests on one phrase (*non ti preoccupare*) and no task. -> "partly".
2. "Ask for things and give things: yes": giving rests on *ecco, prego* and *do, dai, dà*, and no task asks for it. -> "asking yes; giving partly".
3. "Describe people, objects, home: yes": CV p. 63 asks to name an object and say its shape and colour; A1 has no word for shape (*rotondo* comes in A2 unit 2). -> "yes, except shape".
4. Add the missing A1 can-do "read out a very short prepared statement, e.g. introduce someone" (CV p. 66): *persone* has the words, no task. -> "partly".
5. Picture ideas, *vestiti*: "the ten colours" -> "the nine colours of *vestiti* and *nero, azzurro, verde* from *persone*".
6. The table's two gap columns count words only (865), the others words and phrases (1,012). -> say so under the table.

## 3. plan.md, courses/it.json, source/it-b1/plan.txt

Right: all places exist in `italy.json` (Lugano and Bellinzona too); A1 units in `courses/it.json` are identical to the app's; no id twice; every lesson has 8 to 12 items (A2 9 to 11, B1 10, one lesson 11); needs form one line. B1 has 56 lessons and 561 items.

### Can-dos not covered
- **A2:** a short rehearsed presentation and answering simple questions (p. 66); diary entries and an imaginary biography (p. 67); passing on the main point of a text or talk to someone else (mediation; only A1 pieces); getting round a missing word ("it's for cutting...", *serve per*) ; a phone call as a task. Taught but never asked for in a task: booking a room, an office, saying sorry and thank you, a written note, talking about news, online post.
- **B1:** a prepared presentation with questions (p. 66); interviewing someone with prepared questions; taking notes while listening and passing on a phone message; following a radio or TV programme; a personal letter about feelings and events; sympathy for bad news (*mi dispiace tanto, condoglianze*); bank and official business in a less usual situation.
- plan.md has a can-do table for A2 and none for B1.

### Must fix
1. plan.md: add the B1 can-do table, with a home for the gaps. -> presentation: unit 11 task; interviewing: unit 8 or 10 task; phone message: unit 7 task; personal letter: unit 14 task.
2. era-gia-partito: "trasloco di nascita → origine" is a drafting note, not an item. -> "paese natale" (*origine* stays in da-dove-viene).
3. era-gia-partito: "appena + trapassato" is a label, not an item. -> move to the grammar field; new item "generazione".
4. Already taught, replace: *cresciuto* (A2 unit 11) -> "gioventù"; *smettere* (A2 unit 11) -> "riprendere"; *superato* (A2 unit 9) -> "esito"; *esagerato* (form of *esagerare*, A2 unit 13) -> "vantaggioso"; *giusto* (A1) -> "ingiusto"; *gentile signora* (both words A1) -> "oggetto (of an email)"; *volume alto* (A2 *volume*) -> "inquilino".
5. Known word, new meaning: keep, but each needs its own meaning line. -> *maturo* "mature (in A1: ripe)"; *difetto* "flaw in character (in A2: fault)"; *entro* "by (a date), not I go in"; *fatto* "fact, not done"; *prova* "proof, not he or she tries"; *chi* "those who"; *rispetto* "respect"; *aumento* "rise"; *spreco* "waste (the noun of sprecare)".
6. *prova* stands twice (l-esame and una-notizia-vera). -> l-esame: "esame scritto"; una-notizia-vera: "prova (proof)".
7. Wrong, cut off or unnatural: "a presto risentirci" -> "a risentirci"; "vivere d'aria" (not a trait) -> "avere un buon carattere"; "tutti e due hanno ragione" (a sentence) -> "dare ragione a"; "andare liscio" -> "è andato tutto liscio"; "condivisione dell'auto" -> "car sharing"; "messaggio per" -> "lasciare un messaggio"; "compito di ognuno" -> "fare la propria parte"; "titolone" -> "titolo sensazionale"; "consegnare in hotel" -> "consegna in hotel"; "costi" -> "costo".
8. Items marked "to read" (*affinché*) can't be: every item is asked in four memories. -> take *affinché* out of the list, show it only in the rule's "More" view. The same for *il cui, la cui* and *benché* as grammar points.
9. spero-che, lesson 4 packs *prima che, perché, purché, a patto che, affinché* into one lesson: B2 load. -> grammar "prima che + congiuntivo"; *a patto che* as a phrase; drop *purché, affinché*.
10. spero-che, order: the unit's title (*che vada bene*) needs *vada*, taught in lesson 3. -> teach *vada* in lesson 1, or call the unit "Spero che sia vero".
11. credo-che-abbia-ragione: *evidente* and *essere sicuro* take the indicative (*è evidente che ha ragione, sono sicuro che viene*), inside a subjunctive lesson. -> note "indicative: you're sure" and contrast pairs, or move them to unit 10.
12. ha-detto-che: "reported speech in the present and past" reaches the *condizionale passato* (*ha detto che sarebbe venuto*), which nothing teaches. -> "*dice che* + present; *ha detto che* + present, imperfect or past; no future in the past".
13. raccontami-una-storia: "tenses in a tale" and *e vissero felici e contenti* need the *passato remoto*, which research.md leaves out. -> "*c'era una volta* + imperfect and passato prossimo; *e vissero felici e contenti* as a fixed phrase".

### Should fix
1. Above B1, replace: *sfumatura* -> "colore vivo"; *moderare* -> "guidare la discussione"; *sopralluogo* -> "controllo"; *attendibile* -> "affidabile" (recycled from unit 2); *smentire* -> "correggere"; *tramandare* -> "passare di generazione in generazione"; *provvedimento* -> "decisione"; *rintracciare* -> "ritrovare"; *mareggiata* -> "mare mosso"; *manodopera* -> "costo del lavoro"; *rimpianto* -> "rimpiangere, to read only"; *fare tesoro* -> "imparare da"; *tenere il muso* -> "essere offeso"; *alla fine dei conti* -> "tutto sommato"; *appello* -> "data dell'esame"; *spettabile* -> read it in the letter, no item.
2. Word families, in one lesson or across lessons, count twice: rischio/rischiare, fidarsi/fiducia/tradire la fiducia, apprendere/apprendimento, consumo/consumare, smarrire/smarrimento, inaugurare/inaugurazione, speranza/augurio/mi auguro, morale/lieto fine, commuoversi/commovente, coinvolgere/coinvolgente, riassunto/riassumere/riassumendo, diffondersi/diffondere, pazienza/perdere la pazienza. -> one of each pair as the item, the other in the note.
3. About 25 items are free combinations of known words (*qualche anno prima, opinione diversa, ricetta originale, lavoro da casa, colloquio finale, notizia falsa, secondo il giornale, trama complicata*). -> put them in sentences; use the places for missing B1 topic words: *legge, diritto, elezione, tassa, assicurazione, pronto soccorso, vaccino, condoglianze, discorso, presentazione*.
4. *scala a pioli*: *scala* is A2 and is enough. -> "cassetta degli attrezzi".
5. First conditional appears twice (unit 9 l-esame, unit 11 se-tutti). -> unit 9 "se + present", unit 11 "se + future".
6. The *congiuntivo* has no grammar line after unit 3. -> add "again: *credo che, mi sembra che* + congiuntivo" to pro-e-contro, un-libro-che-consiglio and secondo-lui-secondo-lei.
7. guardando-indietro: the gerund for "while, by" is B2 in Genova. -> keep it to common verbs (*guardando, parlando, studiando*) with the same subject, or only to understand.
8. "10 or 11 new items" and "about 600": -> "10 items (one lesson 11), 561 in all; about 2,137 items by the end of B1".
9. plan.md, A2 "about 1,575" -> "1,576".
10. Thread: Emma moves in with Yuki in Torino (A2 unit 6) and takes a job in Trieste, at the other end of the north, in unit 10, without a word about it. -> one line in a story of unit 10 or 11 or in plan.md: "she moves to Trieste for the job".
11. `courses/it.json` points to `it-b1/...` stops that don't exist; the app's checks refuse a stop whose content isn't in its pack. -> say in plan.md: "keep B1 units out of `library/courses/it.json` until the pack is written".
12. Job units for children: la-candidatura (*contratto a termine, dare le dimissioni*) is adult content in a required unit. -> one lesson with a school or club setting (*candidarsi come volontario*), or say it in the README. Nothing in B1 is otherwise unsuitable; *tradire la fiducia* is fine.

## 4. The A2 level

Good overall: pronunciation hints were read one by one and no wrong stress was found; the fourteen stories are coherent, friendly and in the right register (*Lei* with strangers, *tu* with friends); no content unsuitable for children.

### Must fix
1. Speaking un-regalo-per-un-amico: the model fails its own check ("say what she likes"). -> add `a yuki piace | a yuki piacciono`.
2. Speaking lists reject many right answers because each names a few verb forms or numbers. Tested with the app's own `partsSaid` on 17 invented answers in right Italian: one passed every part (two of the 17 also left a part out). The limit is 12 ways a part, so in full lists swap the rarest forms for these:
   - com-ero-da-piccolo, what you were like: `ero | eravamo | avevo | mi piaceva`; what you often did: add `tutti i giorni | ogni giorno | sempre | spesso`; what is different: add `più`.
   - racconta-cosa-e-successo, what happened: `all'improvviso | è successo | è arrivato | è arrivata | ho perso | ho visto | ho sentito | sono caduto | sono caduta | ho rotto | ho dimenticato | ho lasciato`; how it ended: add `è finito bene | alla fine`.
   - dal-dottore-per-te, since when: `da ieri | giorni | settimana | settimane | un mese | stamattina | ieri sera | lunedì | domenica`; ask: add `va bene se`.
   - aiuta-un-amico-in-cucina, warning: add `attento | attenta | bolle | scotta`.
   - un-regalo-per-un-amico, why: add `è interessante | costa poco | è perfetto | è utile`; opinion: add `cosa ne dici`.
   - in-negozio-con-un-problema: greet add `salve`; problem add `non funziona | è sporca | è grande | è piccola`; want add `vorrei`.
   - racconta-la-vacanza, where: add `ho passato | abbiamo passato`; how long: add `weekend | fine settimana | giorno | mesi`; problem: add `ho perso | problema`; liked best: add `la cosa più bella | preferito`.
   - come-arrivo-da-te, place: add `banca | stazione | farmacia | scuola | supermercato`.
   - i-tuoi-progetti, where: add `mi trasferirò | l'anno prossimo`.
   - un-invito-per-te, can't: add `non vengo | non riesco`; reason: add `parto | viene | ho un esame`; favour: add `puoi | mi puoi`; other time: add `ci vediamo`.
   - cosa-ne-pensi-del-film, actor: `attore` does not match *l'attore* or *un'attrice*: add `l'attore | l'attrice | un attore | un'attrice`; what: add `ho visto | un film`; opinion: add `è un film | bellissimo`; friend: add `ti piace | l'hai visto`.
   - un-giorno-in-montagna, where and when: add `vuoi venire | domani | in montagna`.
   - quale-casa, advantage: add `giardino | costa meno | costa molto | vicino | lontano`.
3. Same cause, all tasks: a listed word is missed after an elided article (*l'attore, l'incrocio, un'attrice*). -> list both forms (come-arrivo-da-te: `all'incrocio | l'incrocio`), or have the app strip *l', un', all', dell'* before matching.
4. Story il-colloquio-di-emma, last line: *venga* is irregular and taught nowhere. -> "Benissimo. Ma può venire alle dieci, non alle otto!" = "Great. But you can come at ten, not at eight!"
5. Story il-colloquio-di-emma, question 3: "Emma came an hour early" isn't in the text (no appointment time is given, only the opening time). -> "Emma was there an hour before the museum opened".
6. Story persi-a-venezia: "Ci guarda." uses *ci* = us, right after unit 8 taught *ci* = there; "us" stands only in the long text of the unit 5 pattern, in no sentence. -> "Il gatto è lì. Mi guarda." = "The cat's over there. It's looking at me."
7. Story la-volpe-e-il-panino: "Sediamoci qui." *sedersi* is not in A1 or A2, and the form escapes the check. -> "Fermiamoci qui." = "Let's stop here." (*fermarsi*, unit 2), or gloss it.
8. Story la-volpe-e-il-panino: "Si sentono solo gli uccelli." The plural with *si* has no example anywhere in A2. -> "Si sente solo il vento." = "You can only hear the wind."; or add one sentence in unit 9: "Qui si comprano i biglietti."
9. Wrong dictionary forms in stories (tapping shows the wrong meaning): *pasti* -> *pasto*, not *pasta* (dal-dottor-ferri); *Che silenzio!* -> not *silenzioso*: teach or gloss *silenzio*; *si sentono* -> *sentire*, not *sentirsi* (la-volpe-e-il-panino).
10. Grammar line of unit 6 promises "as ... as" but no line or sentence shows it. -> add to the line "alto come = as tall as" and a sentence "Torino non è grande come Roma." = "Turin isn't as big as Rome."; or drop "as ... as".
11. Grammar line of unit 4: *non* + infinitive is missing from the line, though the next lesson is called Non toccare! (it stands only in the pattern's long text). -> add "With non, the infinitive: non toccare!".
12. Can-dos not delivered by their task: unit 5 (thank, apologise), unit 8 (book, deal with problems at the hotel), unit 9 (deal with an office), unit 12 (a short note), unit 13 (news and life online). -> either widen the prompt by one part (unit 5 "... then thank a friend for a present"; unit 8 "... first ask the hotel if a double room is free") or put these in the unit test; as written the unit's goal says more than is checked.

### Should fix
1. Hints that give the plural beside a singular headword: *istruzione* "ee-stroo-TSYOH-nee" -> "ee-stroo-TSYOH-neh"; *scienza* "SHEN-tseh" -> "SHEN-tsa"; *rifiuto* "ree-FYOO-tee" -> "ree-FYOO-to"; *previsione* "-nee" -> "preh-vee-ZYOH-neh"; *lenzuolo* "len-TSWO-la" -> "len-TSWO-lo, len-TSWO-la".
2. *la cuffia* = headphones: people say the plural. -> headword "le cuffie", note "always plural; say KOOF-fyeh".
3. *scala*: "one ladder is una scala" -> "una scala is a staircase, or a ladder".
4. *liceo*: "secondary school (for 14 to 19)" -> "a type of upper secondary school (14 to 19) that prepares for university; not every school is a liceo".
5. *farò*: "farò = I'll do" under "to do, to make" -> "farò = I'll do, I'll make".
6. *maestro*: "only at primary school" -> "at nursery and primary school".
7. *migliore* "better, best" -> note "il migliore = the best".
8. Story il-maglione-di-marco: a jumper rarely has buttons. -> "Marco, c'è una macchia!" = "Marco, there's a stain!"; question 3 "there's a stain"; then change the wrong option of question 1 from "there's a stain" to "it's too big".
9. Story il-colloquio-di-emma, line 2: "grazie per l'appuntamento" -> "grazie per il colloquio" (the unit's own word).
10. Speaking com-ero-da-piccolo, prompt: "..., and one thing or person you miss, and one thing that is different now" -> delete the first "and".
11. Story un-favore: "Dovresti dargli una carota ogni sera" is advice, not a request. -> "Potresti dargli una carota ogni sera?" = "Could you give him a carrot every evening?" (*dovresti* stays in the unit's sentences).
12. Story la-volpe-e-il-panino glosses *volpe* and the next lesson teaches it. -> move *volpe* into sul-sentiero and drop the gloss.
13. Speaking aiuta-un-amico-in-cucina, model: the tomatoes are cut after the pasta is in. -> "Prima taglia i pomodori e metti l'acqua in una pentola. Accendi il fuoco. Quando l'acqua bolle, aggiungi la pasta e un po' di sale. Fai attenzione, la pentola è calda! Poi assaggia."
14. Speaking parla-di-te-al-colloquio asks for "two things you can do" but passes with one. -> split in two parts, or "one thing".
15. Above A2 and replaceable: *facoltà* -> "corso di laurea"; *scartare* -> "aprire il regalo"; *altrettanto* -> "anche a te"; *accogliere* -> "salutare i clienti" (*salutare*, unit 12); *tirocinio* -> "stage"; *coincidenza* -> "cambiare treno"; *inquinamento* -> "inquinato". *aquila, nido, funicolare, scoglio* are B1 but concrete and easy to picture: keep.
16. Unit 11's can-do names the weather, its task doesn't. -> add one part: "say what the weather will be like" `sarà | farà | pioverà | ci sarà`.

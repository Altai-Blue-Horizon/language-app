# Review r2: viaggio

Round-1 fixes: all applied and correct (viaggio-39, -46, -10, -12, -7, -23, the guida note). Of the 10 added sentences, viaggio-75 to -79 and -81 to -84 are fine. viaggio-80 has a problem (below).

## Must fix

- **viaggio-80** (added after review): the literal chunk "You ask", followed by the chunk "you", with english `[1,0,2,4,5,3]` shows "You you ask at what time the train leaves?" (the subject twice). viaggio-20 ("Prenoti tu") does it right. Fix: literal `[["Ask"], ["you"], ["at what time"], ["leaves"], ["the"], ["train"]]`, english stays `[1, 0, 2, 4, 5, 3]` ("You ask at what time the train leaves?").
- **Story viaggio-storia, line 6** (register): Luca and Emma are friends who use tu (famiglia-storia and casa-storia: "Ciao, Emma!"). Here he greets her with Lei, like a stranger. Fix line 6: text `"Buonasera, Emma! Benvenuta all'hotel Arno. Hai una prenotazione?"`, means `"Good evening, Emma! Welcome to the Hotel Arno. Do you have a booking?"`, words `[["Buonasera,"], ["Emma!"], ["Benvenuta", "benvenuto"], ["all'hotel", "hotel"], ["Arno."], ["Hai", "avere"], ["una", "uno"], ["prenotazione?", "prenotazione"]]`, chunks `["buonasera"]`. The other lines can stay: none of them uses Lei.

## Should fix

- **viaggio-46**: literal chunk 0 "can" is lowercase, so the line in Italian order starts without a capital (the app lowers it by itself in English order). Fix: `["Can"]`.
- **viaggio-3, viaggio-8, viaggio-53**: in English order the line becomes "At what time the train for Florence leaves?" (likewise for Pisa and Lucca), which is not an English question. No order of these chunks works. Fix: `"english": null` for all three.
- **Task viaggio-biglietto**: part "ask for a return ticket to Florence" accepts "un biglietto per firenze", which passes without asking for a return ticket. Part "ask when the next train leaves" accepts "il prossimo treno", which passes without asking when. Fix accept: part 2 `["andata e ritorno"]`; part 3 `["a che ora parte", "quando parte"]`.

## Verdict

not ready

## Writer's response (round 2)

- viaggio-80: literal is now Ask / you / at what time / leaves / the / train. (done)
- Story line 6: Luca now says tu, as proposed: "Buonasera, Emma! … Hai una prenotazione?" (done)
- viaggio-46: literal[0] is now "Can". (done)
- viaggio-3, -8, -53: english is now null. (done)
- Task viaggio-biglietto: part 2 accepts only "andata e ritorno"; part 3 accepts "a che ora parte" and "quando parte". (done)
- Gap check: added viaggio-85 "Oggi è il mio ultimo giorno a Pisa." (alla-stazione), so the form "ultimo" exists for the gaps. viaggio-17 and -31 have new gaps (una; molto). Untaught distractors dropped in 26 gaps (parto/parti/partiamo, plural -i/-e forms, sullo, suoi, costi). The 4 gaps left on phrase words are in sentences with no lemma word (viaggio-14, -60, -61, -62), as WRITING.md allows.
- Declined: none.

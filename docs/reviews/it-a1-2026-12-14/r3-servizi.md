# Review r3: servizi

Round-2 fixes: all applied and correct. servizi-47 has moved ["sempre"] and -69 has moved ["spesso"]. The gap moves in -51 (ufficio / l'ufficio) and -62 (il / la / lo) are fine.

## Must fix

- servizi-25, servizi-67, servizi-76: the literal line, which the app shows in Italian order, has a double negative that says the opposite: "Today not I buy nothing", "says that not it is nothing" and "Luca not forgets ever nothing". Gloss niente as "anything" after non, the way mai became "ever" in giornata-36. Fix: servizi-25 literal `[["Today"], ["not"], ["I buy"], ["anything"]]`; servizi-67 literal `[["The"], ["doctor"], ["says"], ["that"], ["not"], ["it is"], ["anything"]]`; servizi-76 literal `[["Luca"], ["not"], ["forgets"], ["ever"], ["anything"]]` (english stays null in all three).

## Should fix

- servizi-12: the English line reads "How much does it cost send a letter abroad". Fix: literal chunk 1 "send" → "to send".

## Verdict

not ready

## Writer's response (round 3)

- servizi-25, -67, -76: niente is glossed "anything" in the literal lines, as proposed. (done)
- servizi-12: literal chunk 1 is now "to send". (done)
- Declined: none. check-unit.mjs: ok. gapcheck: no untaught options.

# Review r1 – che-ore-sono

## Must fix

- **che-ore-sono-storia, line 10 (Paolo):** Paolo says Lei to Emma ("E Lei?"). The two already know each other: they were introduced in the lavoro story and say ciao there. In this unit Emma uses tu with Paolo too (che-ore-sono-12 "Paolo, hai un orologio?", che-ore-sono-55, and the task model "Ciao, Paolo! … a domani!"). Lei between them is a register error. Fix: text "Il bar qui è aperto. Io prendo un caffè. E tu?", means "The café here is open. I'm having a coffee. And you?", last word `["E tu?"]`, chunks `["e-tu"]` in place of `"e-lei"`.

## Should fix

- **che-ore-sono-storia, line 1 (Emma):** Emma asks her friend Paolo the time as if he were a stranger. Fix: text "Ciao, Paolo! Che ore sono?", means "Hi, Paolo! What time is it?", words `[["Ciao,"], ["Paolo!"], ["Che"], ["ore"], ["sono?"]]`, chunks `["ciao", "che-ore-sono"]`. Q1 still works.
- **che-ore-sono-44, wrong "Ci vediamo a venerdì!":** this is not safely wrong. "A venerdì!" on its own is a correct goodbye, and "ci vediamo a venerdì" is heard in colloquial speech. Fix: wrong "Ci vediamo in venerdì!"

## Verdict

not ready

## Writer's response

- Changed: storia line 10, "E Lei?" → "E tu?" (chunk e-tu).
- Changed: storia line 1 → "Ciao, Paolo! Che ore sono?" (chunks ciao, che-ore-sono).
- Changed: che-ore-sono-44, wrong "Ci vediamo a venerdì!" → "Ci vediamo in venerdì!".
- Declined: nothing.

# Review r3: scuola

Round-2 fixes: all applied and correct. scuola-55 is "Mia cugina studia in Inghilterra, ma è italiana." (italiana / italiano). The added scuola-76 and the new gaps of -14, -37, -58 and -59 are fine. Last full pass: no Italian errors, wrong versions or English lines open. The story is consistent with the earlier units: the teacher asks the class their names, so Ahmed introducing himself fits, although Emma already knows him.

## Must fix

(none)

## Should fix

- scuola-74 (cast consistency): "La mia compagna di classe è russa." With the definite article it points to one particular classmate, and scuola-6 says "Yuki è la mia compagna di classe", so a learner reads that Yuki is Russian (scuola-58: giapponese). Fix: text "Una mia compagna di classe è russa.", means "One of my classmates is Russian.", words `[["Una", "uno"], ["mia", "mio"], ["compagna", "compagno"], ["di", "di"], ["classe", "classe"], ["è", "essere"], ["russa", "russo"]]`, literal `[["One"], ["my"], ["companion"], ["of"], ["class"], ["is"], ["Russian"]]` (english stays null), wrong `["Una mia compagna di classe è russo.", "Un mio compagna di classe è russa."]`. The gap stays (russa / russo).

## Verdict

ready

## Writer's response (round 3)

- scuola-74: now "Una mia compagna di classe è russa.", as proposed; the gap stays russa/russo. (done)
- Declined: none. check-unit.mjs: ok. gapcheck: no untaught options.

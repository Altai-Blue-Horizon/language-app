# Review r1: servizi

## Must fix

- **servizi-51**, `english` [0,1,3,2] gives "Excuse me, where is lost property the office". "L'ufficio" is one chunk, so no order of these chunks gives English. Fix: `"english": null`.

## Should fix

- **servizi-19**, "Qual è il codice?" is glossed "What's the PIN?". Asking for someone's PIN is a bad model, especially for children, and the sentence means "code" just as well. Fix means: `"What's the code?"`.
- **servizi-36**, "Il mio cellulare non ha batteria." reads as "my phone has no battery (fitted)". For a flat battery a native says "non ha più batteria". Fix: text `"Il mio cellulare non ha più batteria."` (add `["più", "più"]` after "ha", literal `["any more"]`), wrong `["Il mio cellulare non è più batteria.", "La mia cellulare non ha più batteria."]`; gap stays on "ha". Fix the lesson note too: batteria `"battery: il telefono non ha più batteria = the phone's battery is dead"`.
- **servizi-20**, the gap is on "favore", a word of the chunk per-favore, so it tests nothing from this lesson. Also, the firmare note doesn't say that "firmi qui" is the polite (Lei) instruction, so it can be read as "(tu) firmi = you sign". Fix: gap `{ "index": 0, "options": ["Firmi", "Firmo", "Firmano"] }`; firmare means `"firmo = I sign; firmi, firma; firmi qui, per favore = sign here, please (polite, to Lei)"`.
- **servizi-58**, wrong[0] "Ho male di testa." is not safely wrong: the full form "male di testa" is found in Italian next to "mal di testa". Fix: `"Ho mal da testa."`
- **servizi-50**, `english` keeps the Italian order ("You forget always everything"), and the chunk "You forget" can't take "always" inside it. Fix: `"english": null`.
- **Task servizi-borsa**, part 1 accepts "perdo la borsa" (I lose the bag, present tense), which is not how to say you've lost it, so it shouldn't pass. Fix accept: `["non trovo la mia borsa", "non trovo la borsa", "la mia borsa"]`.
- **Lesson al-telefono, word email**: the article "l'" hides the gender, but servizi-41's wrong version "un email" depends on it. Fix means: `"email, feminine: un'email, le email (never changes)"`.
- **Forms taught but never used in a correct sentence**: spedisce, ricevi, firma, spende, chiami, manda, sente, perdi, dimentica, mano. Add one sentence for each:
  - in-posta: `"Nonna Rosa spedisce un pacco a Luca."`, `"Ricevi spesso pacchi?"`
  - in-banca: `"Emma firma e paga."`, `"Marco spende molto in vestiti."`
  - al-telefono: `"Mi chiami stasera?"`, `"Sara manda un messaggio a Marco."`, `"Nonna Rosa non sente bene."`
  - aiuto: `"Perdi spesso le chiavi?"`, `"Luca non dimentica mai niente."`
  - dal-medico: `"Mi fa male la mano."`

## Verdict

not ready

## Writer's response

- servizi-51: english is now null. (done)
- servizi-19: means is now "What's the code?" (done)
- servizi-36: now "Il mio cellulare non ha più batteria.", with the proposed wrong versions; the batteria note is updated. (done)
- servizi-20: gap is now Firmi/Firmo/Firmano; the firmare note now says the form is polite, to Lei. (done)
- servizi-58: wrong[0] is now "Ho mal da testa." (done)
- servizi-50: english is now null. (done)
- Task servizi-borsa: part 1 no longer accepts "perdo la borsa". (done)
- al-telefono, word email: means is now "email, feminine: un'email, le email (never changes)". (done)
- Added the 10 proposed sentences as servizi-68 to servizi-77 (spedisce, ricevi, firma, spende, chiami, manda, sente, perdi, dimentica, mano), each at the end of its lesson. (done)
- Declined: none.

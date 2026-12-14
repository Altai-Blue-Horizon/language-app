# Review r1 – lavoro

## Must fix

- **lavoro-11, gap:** the sentence has no subject, so "Fai l'insegnante a Roma." ("You're a teacher in Rome") and "Fa l'insegnante a Roma." ("He/She is…") are correct. Only the English decides. Fix: gap `{ "index": 2, "options": ["a", "in", "con"] }`. Alternatively add the subject: text "Io faccio l'insegnante a Roma.", concepts `["present"]`, gap options `["faccio", "fai", "fa"]`.
- **lavoro-10, wrong "Marco fai il barista." and gap options "fai", "faccio":** these read as "Marco, fai il barista!" ("Marco, be the barista!") and "Marco, faccio il barista." Both are correct. Only a comma separates them, and spoken they sound the same. Fix: wrong `["Marco fa barista.", "Marco fa lo barista."]`, gap `{ "index": 2, "options": ["il", "lo", "la"] }`.
- **lavoro-16, wrong "Che lavoro fai Sara?" and gap options "fai", "faccio":** this reads as "Che lavoro fai, Sara?" ("What do you do, Sara?"), which is natural and correct. Fix: gap `{ "index": 0, "options": ["Che", "Chi", "Come"] }`, wrong `["Che lavoro Sara fa?", "Chi lavoro fa Sara?"]`.
- **lavoro-26, wrong "Paolo fai l'autista." and gap options "fai", "faccio":** this reads as "Paolo, fai l'autista!" ("Paolo, you drive!"). Fix: wrong `["Paolo fa il autista.", "Paolo fa autista."]`, options `["fa", "fare"]`.
- **lavoro-47, wrong "Cosa studi Sara?" and gap options "studi", "studio":** this reads as "Cosa studi, Sara?" ("What do you study, Sara?"), which is correct. Fix: gap `{ "index": 0, "options": ["Cosa", "Cose", "Di"] }`, wrong `["Cosa Sara studio?", "Cosa Sara studia?"]`.
- **lavoro-65, wrong "Marco e Sara lavorate insieme." and gap option "lavorate":** this reads as "Marco e Sara, lavorate insieme!" ("Marco and Sara, work together!"), which is correct. Fix: wrong `["Marco e Sara lavora insieme.", "Marco e Sara lavorano insiemi."]`, options `["lavorano", "lavora"]`.
- **lavoro-69, wrong "Marco e Sara cosa fate?" and gap option "fate":** this reads as "Marco e Sara, cosa fate?" ("Marco and Sara, what do you do?"), which is natural and correct. Fix by rewriting without names: text "Loro cosa fanno?", means "What do they do?", words `[["Loro", "loro"], ["cosa", "cosa"], ["fanno", "fare"]]`, punct "?", literal `[["They"], ["what"], ["do"]]`, english `[1, 2, 0]`, moved `["cosa"]`, wrong `["Loro cosa fa?", "Loro cosa fate?"]`, gap `{ "index": 2, "options": ["fanno", "fa", "fate"] }`.
- **lavoro-1, wrong "Giulia sono insegnante.":** this reads as "Giulia, sono insegnante." ("Giulia, I'm a teacher"), which is correct. Fix: wrong `["Giulia è insegnanti.", "Giulia è insegnanta."]`.
- **lavoro-2, wrong "Marco sono barista a Milano.":** this reads as "Marco, sono barista a Milano.", which is correct. Fix: wrong `["Marco è barista in Milano.", "Marco è baristo a Milano."]`.
- **lavoro-4, wrong "Sara sono studentessa.":** this reads as "Sara, sono studentessa.", which is correct. Fix: wrong `["Sara è studentesse.", "Sara è studenti."]`.
- **lavoro-19, wrong "Marco lavori in un bar.":** this reads as "Marco, lavori in un bar." ("Marco, you work in a café"), which is correct. Fix: wrong `["Marco lavora in una bar.", "Marco lavora in uno bar."]`.
- **lavoro-21, wrong "Giulia lavori a scuola.":** this reads as "Giulia, lavori a scuola.", which is correct. Fix: wrong `["Giulia lavora a la scuola.", "Giulia lavora di scuola."]`.
- **lavoro-34, wrong "Sara studio a Milano." and gap options "studio", "studi":** these read as "Sara, studio a Milano." and "Sara, studi a Milano.", which are correct. Fix: wrong `["Sara studia di Milano.", "Sara studia in Milano."]`, gap `{ "index": 2, "options": ["a", "in", "di"] }`.
- **lavoro-35, wrong "Emma parlo inglese." / "Emma parli inglese." and the same gap options:** these read as "Emma, parlo inglese." and "Emma, parli inglese.", which are correct. Fix: wrong `["Emma parla inglesa.", "Emma parla inglesi."]`, gap `{ "index": 2, "options": ["inglese", "inglesi", "Inghilterra"] }`.
- **lavoro-48, wrong "Sara parlo un po' di francese." and gap options "parlo", "parli":** these read as "Sara, parlo / parli un po' di francese.", which are correct. Fix: wrong `["Sara parla una po' di francese.", "Sara parla un po' da francese."]`, options `["parla", "parlare"]`.
- **lavoro-78, wrong "Oggi Marco lavori a casa.":** this reads as "Oggi, Marco, lavori a casa." ("Today, Marco, you're working at home"), which is correct. Fix: wrong `["Oggi Marco lavora a la casa.", "Oggi Marco lavora in la casa."]`.
- **lavoro-44, english:** `[1, 0, 2]` gives "only I speak English", meaning nobody else does. Fix: english `[0, 1, 2]` ("I speak only English"), moved `[]`.
- **lavoro-46, english:** `[0, 2, 1, 3]` gives "Now only I study Italian". Fix: english `[0, 1, 2, 3]`, moved `[]`.
- **lavoro-64, gap option "signora":** "Buongiorno, signora Rossi!" is correct ("Mrs Rossi"). Fix: options `["signor", "signore"]`. Don't add "signori": "signori Rossi" (Mr and Mrs Rossi) is correct too.
- **lavoro-83, wrong "Il lavoro da Paolo non è facile.":** this is correct Italian ("Working at Paolo's isn't easy", with da meaning "at someone's place"). The other wrong version, "è non facile", is also passable, because "non facile" works as one adjective (un lavoro non facile). Fix: wrong `["La lavoro di Paolo non è facile.", "Il lavoro di Paolo non è facila."]`.

## Should fix

- **lavoro-12, wrong "Il lavoro da Giulia è a Roma.":** this can be read as "the job at Giulia's is in Rome". Fix: wrong `["Il lavoro di Giulia è in Roma.", "La lavoro di Giulia è a Roma."]`.
- **lavoro-32, wrong "No, lavoro non in ospedale, lavoro a scuola.":** this is acceptable contrastive negation ("not at the hospital: at a school"). Fix: wrong `["No, lavoro in ospedale non, lavoro a scuola.", "No, non lavoro a ospedale, lavoro a scuola."]`.
- **lavoro-79, wrong "Nonna Rosa è a pensione." and gap option "a":** "a pensione" can mean lodging as a paying guest (stare a pensione). The gap is also on a phrase word with no lemma (see the format note in r1-ciao.md). Fix: wrong `["Nonna Rosa è di pensione.", "Nonna Rosa è in pensiona."]`, options `["in", "di", "con"]`.
- **lavoro-29, lavoro-30, means:** "Do you work here?" and "Where do you work?" can't be told apart from tu (lavoro-18 is also "Where do you work?"). Fix: means "Do you work here? (polite)" and "Good morning! Where do you work? (polite)".
- **lavoro-51, lavoro-53, lavoro-67, means (voi):** English "you" reads as tu. lavoro-53 has the same means as lavoro-18, and lavoro-67 the same as lavoro-13. Fix: means "Are you all from Milan?", "Where do you all work?", "What job do you all do?".
- **lavoro-80, means and literal:** "a beautiful one" is odd for a job. Also the comma stays on the chunk that moves, so the English line reads "It is a difficult, job but beautiful". Fix: means "It's a difficult job, but a lovely one.", literal chunk `["difficult"]` (no comma).
- **lavoro-27, lavoro-72:** only a male speaker is possible ("commesso", "impiegato"), so a woman translating from English is marked wrong. Fix: add otherGender `{ "text": "Non sono autista, sono commessa.", "gender": "f", "who": "speaker" }` and `{ "text": "Sono impiegata, lavoro in ufficio.", "gender": "f", "who": "speaker" }`.
- **Story al-bar-di-marco, line 5 "No, sono studentessa, a Roma.":** the comma is unnatural. Fix: text "No, sono studentessa a Roma.", words `[["No,", "no"], ["sono", "essere"], ["studentessa", "studente"], ["a", "a"], ["Roma."]]`.
- **Story al-bar-di-marco, line 7, means:** "Giulia is an Italian teacher" also reads as a teacher who is Italian. Fix: means "Yes! Giulia is a teacher of Italian."

## Verdict

not ready

## Writer's response

- **Must fix:** all applied, some adapted to words already taught:
  - lavoro-11: the gap is on "a" with a/in/e, because con comes in lesson 2.
  - lavoro-16: the choices are Che/Dove/Di, because Chi and Come aren't taught yet.
  - lavoro-35: inglese/italiana/tedesca, because the app drops inglesi and Inghilterra.
  - lavoro-48: the gap is on "di" (di/a/con), because the app drops "parlare".
  - lavoro-64: signor/signore, plus a new sentence, lavoro-84 "Il signore è tedesco.", so "signore" is a form the app keeps.
  - lavoro-69: rewritten as you proposed ("Loro cosa fanno?").
- **Should fix:** all applied.
  - lavoro-79: the gap moved to "è" (è/e/a), so it isn't on a phrase word.
  - lavoro-27 and lavoro-72 have otherGender.
  - Both story lines are changed.
- **Also changed:**
  - lavoro-58 is now "Chiara è amica di Sara.", so "amica" is written plainly and is a valid choice.
  - Distractors the app would drop are replaced everywhere: the gap check now reports none on phrase words and no untaught options.

# Review r1 – ciao

## Must fix

- **ciao-1, gap:** "Grazie, Marco!" and "Arrivederci, Marco!" are correct Italian; only the English rules them out. No real word is wrong in front of a name here (see the format note under Should fix), so use a misspelling: options `["Ciao,", "Chao,"]`.
- **ciao-2, gap:** "Buonasera, Giulia!" and "Buonanotte, Giulia!" are correct. Fix: options `["Buongiorno,", "Buongiorna,"]`.
- **ciao-3, gap:** "Buongiorno, Marco!" and "Buonanotte, Marco!" are correct. Fix: options `["Buonasera,", "Buonasero,"]`.
- **ciao-u1-1, wrong and gap:** "Salva, Paolo!" is a correct imperative ("Save, Paolo!"), and "Salvi, Paolo!" is its Lei form. In the gap, "Prego, Paolo!" and "Grazie, Paolo!" are correct. Fix: wrong `["Salvè, Paolo!"]`, options `["Salve,", "Salvè,"]`.
- **ciao-4, gap:** "Buonasera, Giulia!" and "Buongiorno, Giulia!" also work as goodbyes. Fix: options `["Arrivederci,", "Arrividerci,"]`.
- **bene-10, gap:** "Buongiorno, Marco!" and "Salve, Marco!" are correct. Fix: options `["Buonanotte,", "Buonanotta,"]`.
- **ciao-5, gap:** "Prego, ciao!" ("You're welcome, bye!") is correct. Fix: options `["Grazie,", "Grazzie,"]`.
- **come-7, gap:** "Salve, Giulia!" and "Buonanotte, Giulia!" are correct. Fix: options `["Prego,", "Preggo,"]`.
- **ciao-6, gap:** "Grazie, buonasera!" is the normal way to leave a shop in the evening (ciao-7 teaches exactly that). Fix: options `["arrivederci", "arrividerci"]`.
- **ciao-7, gap:** "Grazie, buonanotte!" is correct when leaving late. Fix: options `["buonasera", "buonasero"]`.
- **ciao-u1-3, gap:** "Ciao, buongiorno!" is correct (a hello, or a goodbye meaning "have a good day"). Fix: options `["buonanotte", "buonanotta"]`.
- **bene-11, wrong "Salve, io chiamo Marco." and gap:** the wrong version is correct Italian ("Hello, I'll call Marco"). In the gap, "Prego, mi chiamo Marco." works too (a host at the door: "Come in, my name is Marco"). Fix: wrong `["Salve, mi chiamo è Marco.", "Salve, me chiamo Marco."]`, options `["Salve,", "Di,", "Non,"]`.
- **ciao-u1-13, wrong "Dove abiti Giulia?" and gap option "abiti":** this reads as "Dove abiti, Giulia?" ("Where do you live, Giulia?"), which is natural and correct. Only a comma separates them, and spoken they sound the same. "Abito" has the same problem ("Where do I live, Giulia?"). Fix: gap `{ "index": 0, "options": ["Dove", "Di", "Sì"] }`, wrong `["Dove Giulia abito?", "Dove è abita Giulia?"]`.
- **ciao-u1-9, wrong "Marco sei di Milano." and gap option "sei":** this reads as "Marco, sei di Milano." ("Marco, you're from Milan"), which is correct. Fix: wrong `["Marco è da Milano.", "Marco e di Milano."]`, options `["è", "e"]`.
- **ciao-u1-10, wrong "Emma sono di Dublino." and gap option "sei":** these read as "Emma, sono di Dublino." ("Emma, I'm from Dublin") and "Emma, sei di Dublino." Both are correct. Fix: wrong `["Emma è da Dublino.", "Emma e di Dublino."]`, options `["è", "e"]`.
- **dove-12, wrong "Giulia abiti in Italia.":** this reads as "Giulia, abiti in Italia." ("Giulia, you live in Italy"), which is correct. Fix: wrong `["Giulia abita a Italia.", "Giulia abita di Italia."]`.
- **ciao-u1-20, wrong "Emma sono irlandese.":** this reads as "Emma, sono irlandese." ("Emma, I'm Irish"), which is correct. Fix: wrong `["Emma è irlandesa.", "Emma è irlandesi."]`.
- **come-4, gap:** "Grazie, Marco, come stai?" is correct. Fix: options `["Ciao,", "Di,", "Non,"]`.
- **bene-7, gap:** "Grazie, a presto!" and "Prego, a presto!" are correct. Fix: gap `{ "index": 1, "options": ["a", "di", "in"] }`.
- **bene-9, wrong "Da domani, Giulia!":** this is correct Italian ("Starting tomorrow, Giulia!"). Fix: wrong `["A domana, Giulia!", "In domani, Giulia!"]`.
- **ciao-u1-32, gap:** "Buongiorno, a presto!" and "Salve, a presto!" are correct goodbyes. Fix: gap `{ "index": 1, "options": ["a", "di", "in"] }`.
- **ciao-u1-21, gap option "Lei":** "Lei è italiano." is correct with the polite Lei said to a man ("You're Italian"). Fix: options `["Lui", "Io", "Tu"]`.
- **ciao-u1-22, wrong "Lei è italiano.":** this is correct with polite Lei to a man. Fix: wrong `["Lei sono italiana.", "Lei sei italiana."]`.
- **ciao-u1-24, wrong "Lei è tedesco, di Berlino." and gap option "tedesco,":** this is correct with polite Lei to a German man. Fix: wrong `["Lei è tedeschi, di Berlino.", "Lei è tedesca, da Berlino."]`, options `["tedesca,", "tedeschi,", "tedesche,"]`.
- **ciao-u1-26, wrong "Lei è spagnolo, di Madrid." and gap option "spagnolo,":** same problem (polite Lei to a man). Fix: wrong `["Lei è spagnoli, di Madrid.", "Lei è spagnola, da Madrid."]`, options `["spagnola,", "spagnoli,", "spagnole,"]`.
- **ciao-u1-30, gap option "lui":** "Anche lui è irlandese." is correct, because irlandese has one form for men and women. Fix: options `["lei", "io", "tu"]`.
- **Phrase grazie, `about` (plan-words.json, lesson ciao):** "Three syllables" is wrong. Grazie has two syllables (gra-zie), as the hint "GRAHT-tsyeh" itself shows. Fix: "Also just thanks. Two syllables, the final e spoken: \"GRAHT-tsyeh\"."

## Should fix

- **Format note, 31 gaps on phrase words (ciao-1, ciao-2, ciao-3, ciao-u1-1, ciao-4, bene-10, ciao-5, come-7, ciao-6, ciao-7, ciao-u1-3, chi-2, chi-8, chi-4, bene-12, bene-15, bene-13, chi-7, bene-11, dove-1, come-1, come-4, bene-4, bene-5, ciao-u1-15, ciao-u1-19, come-8, bene-7, bene-8, bene-9, ciao-u1-32):** the word in the gap belongs to a phrase, so it has no lemma. As I read `public/js/study/new-words.js` (fillChoices), the app keeps only the options that are forms of lemmas the learner knows. So the options written here are dropped and replaced by known words, which in lesson ciao means sì and no. That produces "Sì, Marco!", which is correct. Also, in "Greeting, Name!" no real word is wrong in the slot, which is why the fixes above use misspellings (the writing guide asks for real words). A decision is needed: either put the gap on a word with a lemma where the sentence has one, or have Fill skip gaps whose word has no lemma.
- **bene-13, gap option "nessuno,":** "Di nessuno, Marco!" is correct Italian ("Nobody's, Marco!"). Fix: options `["niente,", "mille,", "piacere,"]`.
- **ciao-u1-15, means:** it is the same as come-8's "Good morning, how are you?", but one sentence uses Lei and the other tu, so translating from English has two answers. Fix: means "Good morning, how are you? (polite)".
- **ciao-u1-16, means:** same problem with come-3. Fix: means "Fine, thanks, and you? (polite)".
- **bene-8, literal:** the comma stays on the chunk that moves, so the English line reads "we see, Each other Marco". Fix: literal `[["Each other"], ["we see"], ["Marco"]]`.
- **Story in-piazza, line 8 "Io? Milano!":** this is clipped. Italians say "Io? Di Milano!", and di is already glossed. Fix: text "Io? Di Milano!", words `[["Io?", "io"], ["Di", "di"], ["Milano!"]]`, means "Me? From Milan!".

## Verdict

not ready

## Writer's response

- **Must fix:** all applied. Where a proposed option is a word the learner doesn't know yet, I adapted it:
  - bene-11: the gap moved to "chiamo" (chiamo/sono/io), because Di and Non come in lesson 3.
  - ciao-u1-24, ciao-u1-26, ciao-u1-27: after "Lei è", any gendered adjective is right with the polite Lei. So these now start with a name (Anna, Carmen, Pierre), and the choices are the two genders of the adjective.
  - ciao-u1-20, ciao-u1-23: the choices are now wrong-gender forms the app keeps (italiano, tedesco / italiana, tedesca). The app drops irlandesi and Inghilterra.
  - ciao-u1-28: the gap moved to "non".
  - grazie note: corrected in the unit's own phrase entry ("chunks"), because plan-words.json is read-only.
- **Lesson ciao (decision needed):** the app still can't make gaps safe here.
  - The greeting gaps use the misspellings you proposed. The app replaces them anyway, because the only words known by then are sì and no.
  - come-5, come-6 and ciao-u1-2 keep Si / Non, which the app drops. Whatever it puts instead (sì or no) can make a correct sentence.
  - Recommendation: Fill skips a gap unless all its choices are known forms.
  - The other 31 gaps on phrase words are all in sentences with no word that has a lemma.
- **Should fix:** applied bene-13, ciao-u1-15, ciao-u1-16 and bene-8.
- **Declined:** story line "Io? Milano!" → "Io? Di Milano!". A second glossed "di" makes 2 new words in 27 (7%), over the 5% limit, and "Io? Milano." is natural spoken Italian.
- **Also changed:**
  - ciao-u1-5: the wrong version "Marco è Giulia" can be read as "Marco, è Giulia" (it's Giulia), which is correct. It is replaced.
  - Every remaining gap now has only taught forms as choices, apart from lesson ciao.

# Italian A1 in full – review of 14 Dec 2026

The whole pack was rewritten as 20 units (100 lessons, 1,012 new items, 1,572 sentences, 20 stories, 20 speaking tasks) and reviewed
by independent AI reviewers, briefed as teachers of Italian, with the fixed checklist in `it-a1-2026-12-14/CHECKLIST.md` (grammar and
spelling, natural phrasing, register, English, distractors, notes and pronunciation, level, content and child safety). Every finding
went back to the unit's writer, who fixed it or gave a reason; the next round, by a reviewer who had seen neither, checked the fixes and
read everything again. The findings and the writers' responses are in `it-a1-2026-12-14/r<round>-<unit>.md`.

| Round | Units | Must fix | Should fix |
| --- | --- | --- | --- |
| 1 | 20 | 93 | 159 |
| 2 | 20 | 168 | 70 |
| 3 | 16 | 6 | 37 |

Round 2's count is high because it also checked gaps as the app plays them (the app drops a choice no sentence writes with a lemma
and adds a random known word); every gap was rewritten to choices the app keeps. All must-fixes of every round are fixed. Units 1–4
had their round-2 fixes checked by the automatic checks only (no third round, for time); their remaining should-fixes (stress hints on
phrase notes) are open. Automatic checks: the pack and course checks and the full test suite pass.

# AI review: packs/it-a1.json (Italian A1, unit "Ciao!")

Content is reviewed by a separate AI with a fixed checklist before it is used (rulebook, Content publishing; Rafael, 13 Dec 2026).
Each review is recorded here: date, what was checked, what was found, what changed.

## 13 Dec 2026, first review

**Reviewer:** a separate Claude agent that did not write the content, briefed as an experienced Italian teacher.

**Checklist:** grammar and spelling; natural phrasing; register (tu first); English meanings and word-for-word lines; every
"wrong" variant really wrong; every gap option other than the right one wrong in context; pronunciation notes; what a first unit
on greetings would be expected to hold.

**Found (must fix):** about a third of the distractors were correct Italian, so a right answer could be marked wrong:
"Grazia, ciao!" (Grazia is a name), "Prega, Giulia!" (pray), "Mi chiama Giulia" (Giulia calls me), "Ti chiamo Giulia" (I'll call
you), and gap options that make correct sentences ("No, grazie.", "Bene, grazie.", "Sì, grazie.", "Grazie, ciao!"). "Buonasera,
grazie!" sounded odd as a greeting.

**Found (should fix):** natives usually drop *io*; the notes on buongiorno, buonasera, arrivederci, come stai? and prego were
incomplete or misleading; capitals and commas were inconsistent.

**Changed:** every distractor replaced by a real mistake ("Grazzie", "Preggo", "Mi chiamo è…", "Io sei…"); gap options rebuilt;
ciao-7 is "Grazie, buonasera!"; chi-3 and chi-6 drop *io* (chi-1 and chi-5 keep it, with the note that it's usually left out);
"Ciao, Marco, come stai?"; the notes rewritten with register and pronunciation ("chow", "GRAHT-tsyeh", "mee KYAH-mo");
chunk texts lowercase.

**Second pass (same day):** nothing wrong left or introduced; no distractor correct for the English shown.

**Suggested for later (content, for Rafael to decide):** *Come ti chiami?*; more answers to *Come stai?* (*molto bene, così così,
non c'è male*); *a presto*, *salve*, *buonanotte*; *piacere mio*; *di niente*; recognising *Lei* forms (*Come sta?*).

## 13 Dec 2026, review of the full unit Roma

**Reviewer:** the same separate Claude agent, same checklist, plus: the story (natural dialogue, one right answer per question,
nothing culturally odd), the speaking task (accept lists complete for an A1 answer, nothing wrong in them) and the lesson word
notes.

**Checked:** chi-8 (*Ciao! Come ti chiami?*), lesson *Di dove sei?* (dove-1 … dove-19), lesson *Molto bene!* (bene-1 … bene-15),
the new phrases and words, the story *In piazza*, the speaking task *presentati*.

**Found (must fix):** five distractors were correct Italian (*Di dove sono?*, *Sono di Roma?*, *Sì, sei di Milano.*, *Sono
svizzeri.*, *Dove abito?*); the task's bare *sono* would also pass "say your name" for *sono di Roma*.

**Found (should fix):** borderline distractors (*Abito a Roma?*, *sono non di Roma*, *Abito non a Roma*, doubled ones in bene-7
and bene-8, *Abito qua qui*); gaps on a name (bene-8, 9, 13, 15) testing nothing; *sono* = they are not in the notes; the task's
accept lists missing *stai bene*, *come va*, *vengo da*, *il mio nome è*; a real name and town in the model answer.

**Changed:** every distractor replaced by a real mistake; the gaps moved to *Ci*, *domani*, *niente*, *mille*; notes on *sono*
= they are, no capitals for nationalities, and pronunciation (*abito* A-bee-toh, *qui* kwee, *svizzero*, *c'è* cheh, *salve*,
*chiami*, *buonanotte*, *benissimo*); the accept lists extended; the model is *Mi chiamo Luca, sono di Bologna*.

**Kept on purpose:** bare *sono* stays accepted for the name: the speaking matcher (phase 1, milestone 4) must require a name after
it. The story ends *Ciao, Marco!*: *a presto* is taught only in lesson 3, after the story.

**Second pass:** all fine; nothing wrong left or introduced. it-a1 is taken off `awaitingReview`.

## 15 Dec 2026, review of four new lessons in *Ciao!* and *Che lavoro fai?*

**Reviewer:** a separate Claude agent, the same fixed checklist (`it-a1-2026-12-14/CHECKLIST.md`).

**Checked:** *Buona giornata!* (ciao-u1-33 … 54), *Avanti!* (ciao-u1-55 … 75), *Altri mestieri* (lavoro-85 … 102), *Cerco lavoro*
(lavoro-103 … 122): every sentence, English, wrong version, gap and note.

**Found (must fix, 3):** a gap with two right answers (*Arrivederci, a dopo / a domani*), one with a possible second answer (*Con Luca cerca
lavoro*), a wrong version that could pass (*lavora a un cantiere*). **Should fix (11):** wrong versions that differ by an accent only, unnatural
or odd sentences (*A domani? Va benissimo!*, *L'orario di lavoro è difficile*), the English of *va benissimo*, the note on *faccio il*,
domestic workers who all had foreign names.

**Changed:** all 14. In two places the reviewer's sentence used words taught later (*com'è*, *va bene*), so another was written: *Sì, l'orario
di lavoro è molto bello!* and *Sì, Paolo, non c'è problema!*

**Left:** nothing from the checklist.

## 17 Dec 2026, review of the other 49 new lessons

**Reviewers:** three separate Claude agents, the same fixed checklist (`it-a1-2026-12-14/CHECKLIST.md`), each a third of the units; the
units' new stories and speaking tasks (*paesi*, *salute*) included.

**Found:** 522 findings (297 must, 225 should). Nearly all were about the exercises, few about the Italian:

- gaps on a verb in a sentence that doesn't say who acts, where another person of the verb is right too (*Ho / Ha solo mezz'ora*); the
  largest group. The gap moved to another word, or the sentence got its *tu*;
- other gap options and wrong versions that are correct Italian in another sense (*il cinema di Luca*, *Ci sposano?*);
- wrong versions no learner would write (*Ama io la mia famiglia*), now real mistakes (*Io ama*);
- word-for-word lines with the wrong sense (*cucina* = cooks, *sei* = six) or a singular for a plural;
- a dozen unnatural sentences (*Per il primo prendo*, *La sveglia non è corretta*) and a few notes (*dopo di te*, *un'adulta*).

**Changed:** all of them. One replacement was written differently (*Arriva la nostra ambulanza!*), as the lesson needs the word without its
article.

**Left:** the word-for-word lines still put "not" after the verb, as everywhere in the course.

## 17 Dec 2026, the older lessons read again

**Why:** after A1 was finished, the first 1,572 sentences were read a second time with a stricter eye: is a version or a gap choice the app
calls wrong in fact right Italian, above all where the sentence doesn't say who is speaking?

**Reviewers:** three separate Claude agents, briefed as native teachers of Italian, each a third, every sentence read.

**Found:** 96 sentences: 29 where a right answer could have been marked wrong (*È undici euro* after *Ecco il conto*, *Apre la finestra, per
favore* as a polite request, *vado a mare*), 67 where the wrong version was right Italian with another meaning, or no sentence at all
(*Abita a Milano io*). No error in a right sentence or its English.

**Changed:** 91 of them have new wrong versions or gap choices, each a real beginner's mistake. Gap choices are words the course itself
uses, so the app doesn't replace them by chance words.

**Kept on purpose:** *i gnocchi* stays wrong (many say it, the standard is *gli gnocchi*), and so does *Sono caldo* for *I'm hot*, the
classic mistake.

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

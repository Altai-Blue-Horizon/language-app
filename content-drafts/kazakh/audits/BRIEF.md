# Brief for the reviewers of the Kazakh drafts

You are an experienced teacher of Kazakh as a foreign language: native-level Kazakh, fluent English. You did not write this course.
Judge only what is in the files. Do not edit any file except your own report.

Read first: `docs/reviews/it-a1-2026-12-14/CHECKLIST.md` (the fixed checklist; read Kazakh where it says Italian), the top of
`content-drafts/kazakh/tools/build.py` (the line format of the source files) and `content-drafts/kazakh/plan.md`.

Where things are: `content-drafts/kazakh/source/a1/*.txt` holds what was written; `python3 content-drafts/kazakh/tools/show.py a1 <unit id>`
prints each sentence as a learner meets it: text, English, literal line, WRONG versions (the game Choose), GAP choices (first one right), ideas.

Check every sentence, story line, task, note and grammar line for:

1. **Grammar, spelling, suffixes:** vowel harmony, the first sound of endings, softening of к қ п, case and possessive endings, person endings. Standard Cyrillic spelling of Kazakhstan.
2. **Natural phrasing:** would a native say it? No calques from English or Russian.
3. **Register:** сен and сіз right for the scene, and never mixed in one scene by mistake. From the plan: сен from lesson 1, сіз from lesson 3.
4. **English:** natural and faithful. Literal line not misleading.
5. **Wrong versions and gap choices:** each WRONG version must really be wrong Kazakh, or clearly not say the English. Each GAP choice but the first must be wrong there.
6. **Notes and pronunciation:** correct, short, useful to an English speaker.
7. **Level and order:** A1 only; nothing used before it is taught (the build checks words and letters; you check grammar and sense).
8. **Content:** suitable for all ages; no violence, alcohol, romance or adult themes; no words with heavy meanings among the choices; stories coherent, one right answer per question.
9. **Culture and Bayan-Ulgii:** culture notes true and respectful; `u` lines plausible and marked honestly.

Write your report to the path you are given:

- `## Must fix`: errors. One line each: file and line (or sentence id), the problem, the exact corrected text.
- `## Should fix`: unnatural or weak; same format.
- `## Where a native speaker matters most`: at most 8 points the ABH team should check.
- `## Verdict`: ready, or not ready.

Be concrete and complete. Do not list what is fine. Reply with the counts and the five most serious findings.

## Second round

Another reviewer has read these units already (`3-a1-r1-…md`) and the writer has changed them and the build. Check that each must-fix was really fixed, then read
everything again with fresh eyes. The dash is written right after the word before it (`Астана— қала.`) because a pack word can't hold a space: a known format gap,
not a finding. Gap choices that are only misspelt are allowed. Also check that the units of your share cover their can-dos in `plan.md`.

## Third round

Two reviewers have read these units; the writer applied the second report (`4-a1-r2-…md`) and rewrote how the build makes gap choices, literal lines and ideas.
So read with these questions only:

1. Is each must-fix of the second report for your share really fixed?
2. Every line of `show.py` for your share: is any GAP choice after the first right Kazakh that also says the English? Is any WRONG version right Kazakh saying the English? Is any literal line false?
3. Are the lines that changed or are new (`git diff c3a70eb -- content-drafts/kazakh/source/a1`) right and natural Kazakh, and taught before they are used?
4. Do the unit tasks accept what a learner of that unit would say? (`partsSaid` in `public/js/study/stop-rules.js`.)

The English always stands beside the sentence in the gap game, so a choice that makes a sentence with another meaning is a should-fix, not a must-fix.
Must-fix means: a learner would be taught something false, or be marked wrong for something right. Keep the report short.

## A2, first round

Level A2 (`source/a2/*.txt`, `python3 show.py a2 <unit id>`): 12 units, 60 lessons. The same questions as above, for A2: `plan.md` has the can-dos. The learner knows all of A1
(`packs/kk-a1.json`) and the A2 units before. The wrong versions and gap choices not written in the source (`w=`, `g=`) are made by the build: mostly misspellings, which is allowed.
The English always stands beside the sentence in every game, so a choice that makes a sentence with another meaning is no must-fix.
Must-fix means: wrong or clearly unnatural Kazakh, a learner taught something false, or marked wrong for something right (tasks included: run them through `partsSaid`).
Give each fix as the exact new source line or part, so it can be pasted: `05:34 → s … | …`.

## A2, second round

The first report of your share (`6-a2-r1-…md`) has been applied. Check that each must-fix was really carried out, then read `show.py` for the whole share again with fresh eyes.
Run each unit task through `partsSaid` with three answers of your own. Report must-fix points (learner taught something false, wrong or unnatural Kazakh, marked wrong for something right) and only the should-fix points that matter.
Write every fix as `NN:LL → `new source line`` with one code span per line number, and insertions as `after NN:LL add → …`, so they can be applied by script.

## B1, first round

Level B1 (`source/b1/*.txt`, `python3 show.py b1 <unit id>`): 15 units, 75 lessons. The same questions as for A2, for B1. The learner knows A1 and A2 and the B1 units before.
Check every sentence, story, task, note, rule line and mistake line. Look hardest at: naturalness (no word-for-word English), endings and government of verbs, the grammar notes, literal lines that are false,
WRONG versions or GAP choices that are right, words whose gloss misleads, culture notes (yurt, customs, eagles, tales), suitability for all ages, can-do coverage against `plan.md`.
Run each task through `partsSaid` (end node scripts with process.exit(), use `timeout 60`) with three answers of your own; the app allows any number of single words in a part.
Write every fix as `NN:LL → `new source line`` (the complete line, or only the `w=`, `g=` or `l=` part) with one code span per line number, and insertions as `after NN:LL add → …`, so they can be applied by script.
`NN:LL` is the source file's number and line. Must-fix and should-fix as defined in "A2, first round".

## B1, second round

The first report of your share (`8-b1-r1-…md`) has been applied by script. Check that each must-fix was really carried out, then read `show.py` for the whole share again with fresh eyes
(`cd tools; python3 show.py b1 <unit id>`). Run each unit task through `partsSaid` with three answers of your own (end node scripts with process.exit(), use `timeout 60`).
Report must-fix points (learner taught something false, wrong or unnatural Kazakh, marked wrong for something right) and only the should-fix points that matter.
Write every fix as `NN:LL → `new source line`` (the complete line, or only the `w=`, `g=` or `l=` part) with one code span per line number, and insertions as `after NN:LL add → …`, so they can be applied by script.
Change no file except your report. End with a verdict: does an open point still block learning?

## Final check

Only the last changes and the whole as a product, not a full reading: the lines changed since commit `9be9809` in `source/a2` and `source/b1` (`git diff 9be9809 -- content-drafts/kazakh/source`), the ideas in `show.py`
for those lines, the sample of A1 changes of the third round, the claims in `progress.md`, and whether `progress.md` is enough for a later chat to carry on.

# How the drafts are written

`source/<pack>/` holds a level as it was written, one text file per unit; `tools/build.mjs` turns it into the pack. To change a sentence, change it
here and build again: `packs/`, `extras/` and the A2 units of `courses/it.json` are made by the tool and never edited by hand.

```
node content-drafts/italian/tools/build.mjs it-a2     builds; FULL=1 also lists items with one sentence; exit 1 on a problem
node content-drafts/italian/tools/check.mjs           the app's own checks (checkPack, lessonProblems, checkCourse), and each model answer; PLANT=order|size|pack|model must fail
node content-drafts/italian/tools/measure.mjs <pack>  the ladder's needs, unit by unit
python3 -I content-drafts/italian/tools/review-text.py <pack> <from unit> <to unit> <course>   plain text for a reviewer
node content-drafts/italian/tools/plan-b1.mjs         puts the planned B1 units into the course plan (until B1 is written)
```

## One unit file

```
unit: id | Title | place | needs | id prefix of its sentences | can-do
lesson: id | Title | theme | topic (left out = the theme)
concept: pattern | the line shown for it
+ lemma [forms] (article) = English ; note ^ picture idea
+p phrase-id | the phrase | English | note ^ picture idea
Sentence. = English. ~ a>b | another wrong version ; gap word
story: id | Title            Name: line = English      gloss: lemma/form = meaning      ? question | wrong | *right
task: id | prompt            - part: ways | to say it      model: the answer
```

- A sentence's words find their dictionary form by themselves. `word{lemma|literal}` settles a doubtful one, `word{-}` is a word that isn't an
  item, `[words|literal]phrase-id` marks a phrase in another form.
- `~` gives wrong versions by hand (`a>b` changes those words); the tool fills up to two with mistakes that are always wrong: an article of the
  other gender, the wrong helper verb, the wrong person beside its subject. After `;` stands the gap word; `word/x/y/z` gives the choices by hand, otherwise the tool takes four
  from words already met.
- The tool stops on a word that isn't taught yet, a tense whose unit hasn't come, a repeated sentence, a wrong version that is a right sentence elsewhere.
- `pack.json` names the patterns, the unit each tense opens in, the names used and the words never offered as a choice.

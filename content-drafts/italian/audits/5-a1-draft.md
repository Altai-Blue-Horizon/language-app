# Audit: the better A1 (draft)

The live A1 stays as it is. The draft is `packs/it-a1.json` in this folder: the live pack plus 262 sentences, a gap for every word, grammar lines, wider speaking lists and a new first story.

| Round | What was read | Must fix | Should fix | Report |
| --- | --- | --- | --- | --- |
| 1 | units 1–8, every line | 23 | 52 | `a1-draft-round1-part-1.md` |
| 1 | units 9–14, every line | 14 | 29 | `a1-draft-round1-part-2.md` |
| 1 | units 15–20, every line | 33 | 45 | `a1-draft-round1-part-3.md` |

**What was wrong, mostly:** wrong versions no learner would write (*Dove lavora tu?*), gap choices that also fit, word-for-word lines with the wrong sense (*sei* = you are, where it's the number), and speaking lists that turned good answers away.

**Fixed:** every must-fix and every should-fix. The subject after the verb was a pattern of the live pack too (about 75 sentences), so a rule in `tools/a1.mjs` now writes the mistake learners really make (*Dove tu lavora?*).

**Verdict:** see the whole-course audit for the second reading.

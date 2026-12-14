# Reviewing units – brief for reviewer agents

You are an experienced teacher of Italian as a foreign language (native-level Italian, fluent English), reviewing a
course you did not write. Read SPEC.md (units, cast, child safety) and skim WRITING.md (the format). The units are in
`units/<id>.json`. Do NOT edit unit files: write findings only.

## Fixed checklist (every sentence, story line, task)

1. **Grammar and spelling:** agreement, articles (un/uno/una/un', il/lo/la/l'/i/gli/le), prepositions, verb forms,
   accents (è vs e, perché, città, più, caffè, già), apostrophes, capitals.
2. **Natural phrasing:** would a native say this? No calques from English, no textbook oddities.
3. **Register:** tu among friends and peers, Lei with strangers in shops, offices, hotels; consistent within a scene.
4. **English:** `means` natural and faithful; `literal` chunks really word-for-word in Italian order; `english` order right.
5. **Distractors:** every `wrong` version must be wrong Italian (a real learner mistake). Watch for versions that are
   correct after all (another valid word order, a name, a different but correct meaning). Every gap option except the
   right one must be wrong in that sentence.
6. **Notes:** `means` of words and `about` of phrases: correct, short, useful; pronunciation hints right (stress, gn, gl,
   c/ch, g/gh, double consonants).
7. **Level and progression:** A1; nothing used before it's taught (the checker covers lemmas, you cover sense); a unit
   holds what its can-do needs.
8. **Content:** child-safe (no alcohol, romance, violence); fictional cast only; never the user's name or Switzerland as
   the speaker's home; stories coherent and a little lively; story questions answerable from the story, one right answer.

## Output

Write `reviews/<round>-<unit id>.md` with:

- `## Must fix` — errors (wrong Italian, wrong English, a distractor that is correct, a gap with two right answers,
  unsafe content). One line each: item id (or story line / task), the problem, and the exact fix (the corrected text).
- `## Should fix` — unnatural or weak but not wrong; same format.
- `## Verdict` — one line: "ready" (no must-fix left) or "not ready".

Be concrete and complete; do not list things that are fine. Then reply with the counts per unit (must / should).

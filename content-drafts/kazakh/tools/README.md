# Tools for the Kazakh drafts

| Command | Does |
| --- | --- |
| `python3 build.py a1` (or `a2`, `b1`) | Builds that level’s pack and its files in `extras/` from `source/<level>/*.txt`; build the lower level first. From A2 on it prints which headword it picked where a form has two. Add `x` to list items used in fewer than 3 sentences. |
| `python3 plan.py` | Writes `courses/kk.json`: the path of every unit from its pack, its title, can-do and place from `planned.json` (A2, B1) or the top of the file (A1). |
| `python3 plan-md.py` | Writes `plan.md`. |
| `node check.mjs` | The repo's own checks (`checkPack`, `checkCourse`, `lessonProblems`) on the drafts, plus one script per field and the Latin conversion. Ends with `no problems`. |
| `python3 show.py a1 [unit]` | Prints sentences with literal line, wrong versions, gap and ideas, for a review. |

**Write in `source/`, never in the pack:** while this is a draft, the pack is built from the source. When the course moves into the app, the pack
becomes the one source and this folder's `source/` ends. The line format is at the top of `build.py`.

The build needs the word analyser only for word forms it hasn't met (`analyses.json` keeps the rest). Setting it up takes a minute: top of `analyser.py`.

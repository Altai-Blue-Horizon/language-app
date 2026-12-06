# Status

Updated: 6 Dec 2026

## Where we are

Phase 0 (Foundation), step 3 under way. Cloud storage is removed (approved). The deletions of the landing and legal pages and of push reminders were undone on 4 Dec 2026: features are parked, not deleted (see `docs/decisions.md`). Parked so far: cloud storage (`parked/cloud-storage/`), the pricing page (`parked/pricing/`), the admin feature flags and learner-view switch (`parked/admin-tools/`), the Anki import (`parked/anki/`), push reminders (`parked/reminders/`), Lexicommons' old server with its 52 test files (`parked/server/`). Whisper stays in place, inactive; the other languages wait for step 5. `parked/README.md` lists every approved item and whether it is parked yet.

## Phase 0 steps

1. [x] Create the repository with strategy, rulebook, licence and credits.
2. [x] Bring in Lexicommons: copy the code, record its version, set up GitHub Actions to run the tests.
3. [ ] Strip it down: park the approved list (decisions.md, 4 Dec 2026) in `parked/`, one item at a time; bring back the grammar book.
4. [ ] Backend: extend the `abh-learn` plugin with the jobs the app needs (login, sync files, progress clears, error reports).
5. [ ] Connect and deploy: the app talks to the plugin and runs on staging at `/app/`.
6. [ ] Check: Rafael logs in with a test account, does a lesson, and sees the progress on a second device.

## Next

Step 3: items 20, 19, 21, 15, 13, 23, 14, 17, 12 and 16 are parked (see `parked/README.md`); Explore keeps the grammar and Add your own pack (Rafael chose the plain Explore, 6 Dec 2026). Next: check what is left of the approved list, then step 4 (our own backend).

## Open

- `package.json` still lists the old server's packages (hono, wrangler, MCP, OAuth); removing them needs a fresh `package-lock.json` from the npm registry: step 4.

- Test baseline (first GitHub Actions run, 3 Dec 2026): 145 of 158 tests pass. The 13 failures are Lexicommons' own state, not caused by us:
  - 9 need an argument the test run doesn't pass yet (8 the Dutch word list in `library/lists/`, with which they pass; 1 a recordings list): `test-study`, `test-plan-speed`, `test-first-words`, `test-word-index`, `test-fill-speed`, `test-match-pairs`, `test-new-ideas`, `test-ai-pack-path`, `test-library-recordings`. Step 3 gives the test run a list of each test's arguments.
  - 4 fail on any machine but the author's: `test-inapp-ai` (AI, goes in step 3), `test-quiet-browser` (expects his Mac's Chrome), `test-sample-learner` and `test-readable` (books and the sample learner). Each is fixed or removed with its part in step 3.
  - Until then the test run shows red; that is expected, and no deploy exists yet that it could block.
- Browser checks (`scripts/*-check.mjs`) that open Read, Translate or the AI (e.g. `reader-check`, `home-cards-check`, `knowledge-check`, `app-check`, `first-draw-check`, `local-copy-check`, `ai-check`, `translate-check`) or the community (`community-check`, `explore-*-check`, `grammar-suggest-check`, `requests-check`, `sharing-check`) are reviewed in step 5 with the others.
- `test-sample-learner`: two of its checks ("an idea answered 50 times or more, 85% right or better, is Strong or Solid") fail on the date and seed of the run, as they did before this step; Lexicommons' fragility, to be fixed as its own step.
- `NOTICE`: the third-party parts (packages in `package.json`, `public/vendor/`, fonts) are listed once step 3 has decided what stays.

- The old beta at `new.altai-blue-horizon.org/app/` (from the private website repository) will be replaced by this app; its test accounts go.
- Practical: Claude's workspace can't install packages, so tests run in GitHub Actions.

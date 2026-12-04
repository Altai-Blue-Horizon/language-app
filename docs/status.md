# Status

Updated: 3 Dec 2026

## Where we are

Phase 0 (Foundation), step 2 done: Lexicommons is in the repository unchanged (commit 2130fd2) and GitHub Actions runs its tests on every push.

## Phase 0 steps

1. [x] Create the repository with strategy, rulebook, licence and credits.
2. [x] Bring in Lexicommons: copy the code, record its version, set up GitHub Actions to run the tests.
3. [ ] Strip it down: remove community, AI, billing, translator and other parts not in the plan; adapt their tests.
4. [ ] Backend: extend the `abh-learn` plugin with the jobs the app needs (login, sync files, progress clears, error reports).
5. [ ] Connect and deploy: the app talks to the plugin and runs on staging at `/app/`.
6. [ ] Check: Rafael logs in with a test account, does a lesson, and sees the progress on a second device.

## Next

Step 3: strip it down. First a list of what goes and what stays, for Rafael's approval.

## Open

- Test baseline (first GitHub Actions run, 3 Dec 2026): 145 of 158 tests pass. The 13 failures are Lexicommons' own state, not caused by us:
  - 9 need data Lexicommons never published (a Dutch word-frequency list, a Dutch recordings list): `test-study`, `test-plan-speed`, `test-first-words`, `test-word-index`, `test-fill-speed`, `test-match-pairs`, `test-new-ideas`, `test-ai-pack-path`, `test-library-recordings`. `test-study` and `test-plan-speed` test the learning engine itself, so step 3 gives them our own test data (a small test language) instead.
  - 4 fail on any machine but the author's: `test-inapp-ai` (AI, goes in step 3), `test-quiet-browser` (expects his Mac's Chrome), `test-sample-learner` and `test-readable` (books and the sample learner). Each is fixed or removed with its part in step 3.
  - Until then the test run shows red; that is expected, and no deploy exists yet that it could block.
- `NOTICE`: the third-party parts (packages in `package.json`, `public/vendor/`, fonts) are listed once step 3 has decided what stays.

- The old beta at `new.altai-blue-horizon.org/app/` (from the private website repository) will be replaced by this app; its test accounts go.
- Practical: Claude's workspace can't install packages, so tests run in GitHub Actions.

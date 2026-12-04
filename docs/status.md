# Status

Updated: 3 Dec 2026

## Where we are

Phase 0 (Foundation), step 1 done: the repository exists with the strategy, the rulebook, the licence and the credits.

## Phase 0 steps

1. [x] Create the repository with strategy, rulebook, licence and credits.
2. [ ] Bring in Lexicommons: copy the code, record its version, set up GitHub Actions to run the tests.
3. [ ] Strip it down: remove community, AI, billing, translator and other parts not in the plan; adapt their tests.
4. [ ] Backend: extend the `abh-learn` plugin with the jobs the app needs (login, sync files, progress clears, error reports).
5. [ ] Connect and deploy: the app talks to the plugin and runs on staging at `/app/`.
6. [ ] Check: Rafael logs in with a test account, does a lesson, and sees the progress on a second device.

## Next

Step 2: bring in the Lexicommons code.

## Open

- The old beta at `new.altai-blue-horizon.org/app/` (from the private website repository) will be replaced by this app; its test accounts go.
- Practical: Claude's workspace can't install packages, so tests run in GitHub Actions.

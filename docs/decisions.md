# Technical decisions

Newest first. Each entry: date, decision, reason.

## 3 Dec 2026 – Lexicommons brought in unchanged, at commit 2130fd2

The base is Lexicommons' public repository at commit `2130fd21e18de3c3a30cf3f46dcde929ce45547f` (12 Nov 2026), the same version as the copy downloaded earlier (every file compared: identical). It was copied in unchanged, in its own layout (`public/`, `src/`, `scripts/`, `packs/`, `library/`, `migrations/`, its docs in `docs/`), so that this commit shows exactly what came from Lexicommons and every later change is visible against it. Left out: its `.git` and `.github` folders, and its README, rulebook, licence files, contributing and security notes (our own replace them; its rulebook and content licence are kept in `docs/`). Restructuring into the planned layout (`app/`, `plugin/`, `tests/`) happens while stripping it down. Reason: a clean starting point that can be compared with Lexicommons at any time.

## 3 Dec 2026 – Tests run in GitHub Actions

Every push runs all `scripts/test-*.mjs` (each passes when it exits with 0) on Node 24 after `npm ci`; the summary lists the failures and the logs are kept 14 days. The browser checks (`scripts/*-check.mjs`) need a running app and are added once the app runs on our own backend. Reason: Claude's workspace can't install packages, and a test that only runs on one machine protects nothing.

## 3 Dec 2026 – Open source in the ABH organisation

The app and its backend plugin live in the public repository `altai-blue-horizon/language-app` under AGPL-3.0; course content is CC BY-SA 4.0. Reason: Lexicommons' licences require it for a changed version used by others, and it fits a nonprofit. The ABH website repository stays private.

## 3 Dec 2026 – One-time copy of Lexicommons

The Lexicommons code is copied once and from then on maintained here; its later releases are not merged. Reason: the changes are deep (backend, sign-in, memory and tier rules, exercises, identity), so merging every release would clash constantly; Lexicommons also publishes each release as one large commit. Useful later fixes can be compared and picked up by hand.

## 3 Dec 2026 – ABH hosting with a WordPress plugin as backend

The app runs on the ABH hosting (iTools) at `/app/`; the backend is the WordPress plugin `abh-learn`, extended with the jobs the app needs. Reason: the Lexicommons app does all learning on the phone and needs only about 15 server jobs for the core (accounts, sync files, progress clears, error reports); the plugin from the earlier beta already covers about two thirds of them, keeps everything in one place, and reuses the GitHub → FTPS deploy. Limits: fine for hundreds to a few thousand active learners; because the backend only stores accounts and files, it can move to a bigger server later without changing the app. Rejected: Cloudflare (Lexicommons' own platform), as it would add a separate service and a DNS move for little gain once sign-in is replaced anyway.

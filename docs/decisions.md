# Technical decisions

Newest first. Each entry: date, decision, reason.

## 3 Dec 2026 – Browser checks wait for step 5

Lexicommons has about 150 browser checks (`scripts/*-check.mjs`). They drive the real app in Chrome against its local Cloudflare server, so none of them can run until the app runs on our own backend (step 5). Until then: a check whose whole subject is removed goes with it (e.g. `push-check.mjs` with reminders); the others stay as they are and are reviewed one by one in step 5, adapted to our local server or removed with a reason. Meanwhile every removal is checked by the automated tests and by loading the app in Chrome with a stand-in for the server's account answer.

## 3 Dec 2026 – What stays from Lexicommons (approved by Rafael)

**Kept:** the learning engine (lessons, path, FSRS timing, placement, the 18 games, typed answers, scripts, packs and the pack editor); the app shell, interface-language system, themes, sounds and celebrations; home, streak and statistics; the try-out without an account; device sync (app side); speech through the phone's own recognizer; the mascot Tinta until the golden eagle replaces it; the Italian and Kazakh courses with their grammar notes, word pictures and audio; Dutch word list and packs as test data only.

**Removed:** Lexicommons' Cloudflare server (at the end of step 4, once the plugin replaces it); AI features (ask, own key, practice room, MCP connections; back in phase 6); community (shared books, boards, moderation, corrections, requests, challenges); payments and pricing; the book reader and library; the on-device translator and Whisper; cloud storage (Google Drive, Dropbox, OneDrive); push reminders (back in phase 4); Anki import (back in phase 6); all other languages; the landing page, terms and test pages. Tests of removed parts go with them; tests that check kept code are adapted.

Reason: phase 0 needs the smallest app that learns and syncs on our backend. Everything removed stays in the history at commit `2130fd2` and can be brought back when its phase comes.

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

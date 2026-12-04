# Technical decisions

Newest first. Each entry: date, decision, reason.

## 3 Dec 2026 – Open source in the ABH organisation

The app and its backend plugin live in the public repository `altai-blue-horizon/language-app` under AGPL-3.0; course content is CC BY-SA 4.0. Reason: Lexicommons' licences require it for a changed version used by others, and it fits a nonprofit. The ABH website repository stays private.

## 3 Dec 2026 – One-time copy of Lexicommons

The Lexicommons code is copied once and from then on maintained here; its later releases are not merged. Reason: the changes are deep (backend, sign-in, memory and tier rules, exercises, identity), so merging every release would clash constantly; Lexicommons also publishes each release as one large commit. Useful later fixes can be compared and picked up by hand.

## 3 Dec 2026 – ABH hosting with a WordPress plugin as backend

The app runs on the ABH hosting (iTools) at `/app/`; the backend is the WordPress plugin `abh-learn`, extended with the jobs the app needs. Reason: the Lexicommons app does all learning on the phone and needs only about 15 server jobs for the core (accounts, sync files, progress clears, error reports); the plugin from the earlier beta already covers about two thirds of them, keeps everything in one place, and reuses the GitHub → FTPS deploy. Limits: fine for hundreds to a few thousand active learners; because the backend only stores accounts and files, it can move to a bigger server later without changing the app. Rejected: Cloudflare (Lexicommons' own platform), as it would add a separate service and a DNS move for little gain once sign-in is replaced anyway.

# The server: what the app asks it (step 4 plan)

Written 6 Dec 2026 by Claude, working alone at Rafael's request; Rafael reviews it afterwards. The decisions it takes are also in
`decisions.md`; the two it can't take are at the end.

## In plain words

The app does all the learning on the phone. The server only keeps what has to outlive one phone: who you are (your account), a copy
of your progress and your own packs (so a second device gets them), your app's look, and the bug and error reports. Lexicommons had
a server for this (parked in `parked/server/`, item 23); ours is the WordPress plugin `abh-learn`, in `plugin/abh-learn/`. It answers
the same addresses with the same answers, so the app doesn't change.

## How it works

- **Where:** a WordPress plugin. Every request whose path starts with `/api/` is answered by the plugin before WordPress draws a page
  (the start of the path is one setting, `ABH_LEARN_API_BASE`, so it can move with the app: see question 1).
- **Accounts:** WordPress's own users and passwords (hashed by WordPress, never seen by the plugin). Signing in sets WordPress's own
  login cookie; every call checks it on the server. A user gets the `abh_learner` role, with no rights on the website.
- **Safety:** a call that changes something must come from the app's own site (the browser's `Origin`, as Lexicommons checked it);
  sign-in attempts are limited per account and per connection; every body has a size limit; nothing a person sends is ever run or
  shown as HTML.
- **Storage:** the plugin's own database tables (made on activation, kept on update, removed only by a deliberate uninstall). The
  progress files are kept whole, as the app wrote them: the server never reads inside one (the raw answers stay the truth, as the
  rulebook says).
- **Tests:** PHP tests against a real WordPress on SQLite, in GitHub Actions with the others.

## The calls

"Now" is phase 0; "later" names the phase that needs it. Each "now" call answers as Lexicommons' did (the file named), so the app's
own tests of it keep their meaning.

| Calls | What for | When | Lexicommons' file |
| --- | --- | --- | --- |
| `POST /api/auth/password/login`, `POST /api/auth/logout` | Sign in with a nickname or email and a password; sign out | now (new: Lexicommons had passkeys and Google/GitHub) | `signin.ts`, `sessions.ts` |
| `GET /api/me`, `POST /api/me` (rename), `DELETE /api/me` (delete the account), `GET /api/me/export` | Who you are; your name; deleting the account; everything the server keeps about you | now | `app.ts` |
| `GET /api/account/sync`, `GET` and `PUT /api/account/sync/file` | The account's copy of your progress, settings and own packs: list, read, write (a write over a version another device changed is refused, and the device merges first) | now | `account-sync.ts` |
| `GET` and `POST /api/progress/clears`, `POST /api/progress/clears/<id>/undo` | "Clear progress" on every device, with 7 days to undo | now | `progress-clears.ts` |
| `POST /api/errors`, `POST /api/bug-reports` | Error reports from the app (no account named) and Report a bug | now | `errors.ts`, `bug-reports.ts` |
| `GET`/`PUT /api/look`, `/api/look/images/<hash>`, `/api/look/use`, `/api/look/applied`, `/api/themes…` | Your app's look and saved themes, for your AI | with the AI (phase 6); your devices share the look through the account's copy instead (sync kind `look`, pictures as `look-image` files) | `looks.ts`, `theming.ts` |
| `/api/packs/device`, `/api/packs/inbox`, `/api/packs/changes…`, `/api/packs/copies/<id>` | Your AI's changes to your packs, relayed to every device | with the AI (phase 6); your own edits, Undo and deletes travel in the account's copy | `packs.ts` |
| Sign-up with an invite code, password change and reset, an email on the account, nickname rules | The strategy's account jobs | phase 1 | `accounts.ts`, `account-email.ts` |
| Passkeys, Google and GitHub sign-in | Not in the strategy for now (passkeys "later, as an option") | later | `signin.ts` |
| Groups, leaders, class lists | Groups and children | phase 5 | – |
| Community, AI, reminders, books | Parked with their features | their phases | parked |

What `/api/me` says for things we don't have: no passkeys, no Google or GitHub, `mayShare: false`, `aiConnected: false`, no plan, no
stores of your own (cloud storage is gone), `accountSync: true`.

## Built so far (6 Dec 2026)

Sign in and out, `/api/me` (and rename, export, delete), the account's copy of the synced files, clears, error and bug reports: in
`plugin/abh-learn/`, with 41 tests (`tests/php/`) and the two-device check (`tests/e2e/two-devices.py`), all passing.

## Three questions for Rafael (the plugin works either way)

1. **Where the app lives** (decided 7 Dec 2026: its own address, `app.altai-blue-horizon.org`). Lexicommons' app expects to own its site: its files and calls start at `/` (`/js/…`, `/api/…`, `/login`,
   `/library/…`), and its landing page is the site's home page. On our hosting WordPress owns `/`. Either the app gets its own
   address (e.g. `app.altai-blue-horizon.org`, served from the same hosting and WordPress, nothing in the app changes), or it moves
   under `/app/` (every address in the app changes, a large change). Recommendation: its own address. Needed before step 5.
2. **The sign-in screen** (decided 7 Dec 2026: option B, built as `public/login/`; see `docs/decisions.md`). Lexicommons' sign-in page was drawn by its server and offered passkeys, Google and GitHub; it is parked
   with the server. The strategy wants a nickname or email and a password. So the app needs a new sign-in screen: a mockup for
   Rafael first. Until then, the local tests sign in through the call alone.
3. **The look and the packs relay** (decided 7 Dec 2026: option A, as recommended; both built: see `docs/decisions.md`). Both were built on Lexicommons' server around checks that live in the app's JavaScript: a look's
   CSS is checked by `lx/look-rules.js` and `css-safety.js`, a change to a pack by the pack format's own rules. Doing the same in PHP
   means writing those checks a second time, in another language, and keeping the two the same forever. The packs relay exists for
   your AI (parked, phase 6): it carries the AI's changes to every device; the app sends your own edits through it only because the
   relay is there. Recommendation: for now, your own pack edits, Undo and deleting a pack stay on the device and reach your other
   devices through the account's copy (as they do on a device signed out), and the relay comes back with the AI; the look is kept by
   the server as the account's own data, checked by each device before it uses it, as the synced files are. Both are changes to how
   the app works inside (nothing a learner sees changes), so they wait for Rafael. Until then, editing your own pack while signed in
   fails with "There is no such address", and the look doesn't follow you to another device.

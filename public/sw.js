// Service worker: keeps the app shell available offline. Pages that change who you are or what you can reach
// (sign-in, consent, the gate, every API, MCP, uploads) always go to the network and are never cached.

const VERSION = "shell-763";
// The whole app shell, so it works offline straight after install. Bump VERSION (and the ?v= in app/index.html)
// whenever these change.
const SHELL = [
  "/app/",
  "/js/lx/theme-boot.js?v=755",
  "/css/lx/tokens.css?v=755",
  "/css/lx/art.css",
  "/css/lx/base.css?v=755",
  "/css/lx/components.css?v=755",
  "/css/lx/presets.css?v=755",
  "/css/lx/appearance.css?v=755",
  "/css/shell.css?v=755",
  "/css/lx/settings-wide.css?v=755",
  "/css/splash.css?v=755",
  "/js/shell/main.js?v=755",
  "/js/shell/api.js",
  "/js/lx/i18n.js",
  "/js/lx/locales.js",
  "/js/i18n/shipped.js",
  "/js/i18n/en/index.js",
  "/js/i18n/en/core.js",
  "/js/i18n/en/welcome.js",
  "/js/i18n/en/home.js",
  "/js/i18n/en/know.js",
  "/js/i18n/en/study.js",
  "/js/i18n/en/settings.js",
  "/js/i18n/en/signin.js",
  "/js/shell/interface-language.js",
  "/js/shell/interface-rules.js",
  "/js/shell/settings-downloads.js",
  "/js/shell/study.js",
  "/js/shell/settings.js",
  "/js/shell/settings-streak.js",
  "/js/shell/welcome.js",
  "/js/shell/keep-here.js",
  "/js/shell/other-owner.js",
  "/js/shell/keep-rules.js",
  "/js/site-facts.js",
  "/js/shell/install-guide.js",
  "/js/shell/settings-install.js",
  "/js/know/today.js",
  "/js/know/word-index.js",
  "/js/know/home-cards.js",
  "/js/know/today-pose.js",
  "/js/know/page.js",
  "/js/know/concept.js",
  "/js/know/activity-names.js",
  "/js/know/cards.js",
  "/js/know/cards-more.js",
  "/js/know/week-tinta.js",
  "/js/know/slices.js",
  "/js/know/words-page.js",
  "/js/know/ideas-page.js",
  "/js/know/week-page.js",
  "/js/know/everyday-page.js",
  "/js/know/time-page.js",
  "/js/know/pile.js",
  "/js/know/summary.js",
  "/js/know/streak.js",
  "/js/know/streak-days.js",
  "/js/know/celebrate.js",
  "/js/know/celebration-ui.js",
  "/js/know/share-card.js",
  "/js/lx/sound.js",
  "/js/lx/sound-kit.js",
  "/audio/fx/right.mp3",
  "/audio/fx/wrong.mp3",
  "/audio/fx/tile-in-1.mp3",
  "/audio/fx/tile-in-2.mp3",
  "/audio/fx/tile-out-1.mp3",
  "/audio/fx/tile-out-2.mp3",
  "/audio/fx/match-1.mp3",
  "/audio/fx/match-2.mp3",
  "/audio/fx/match-3.mp3",
  "/audio/fx/match-4.mp3",
  "/audio/fx/match-5.mp3",
  "/audio/fx/match-6.mp3",
  "/audio/fx/match-7.mp3",
  "/audio/fx/match-8.mp3",
  "/audio/fx/match-last.mp3",
  "/audio/fx/match-miss.mp3",
  "/audio/fx/session-done.mp3",
  "/audio/fx/day-counted.mp3",
  "/audio/fx/unit-done.mp3",
  "/audio/fx/path-press.mp3",
  "/audio/fx/tinta-hop.mp3",
  "/js/know/ui.js",
  "/js/lx/error-report.js",
  "/js/lx/reload-holds.js",
  "/js/lx/error-clean.js",
  "/js/lx/bug-rules.js",
  "/js/lx/report-form.js",
  "/js/lx/ui.js",
  "/js/lx/bidi.js",
  "/js/lx/shapes.js",
  "/js/lx/icons.js",
  "/js/lx/symbols.js",
  "/js/lx/stop-art.js",
  "/js/lx/edge.js",
  "/js/study/path-page.js",
  "/js/study/course-plan.js",
  "/js/study/course-network.js",
  "/js/study/course-bundle.js",
  "/js/study/course.js",
  "/js/study/course-progress.js",
  "/js/study/course-now.js",
  "/js/study/map-outline.js",
  "/js/study/learn-map-view.js",
  "/js/study/learn-page.js",
  "/js/study/stop-page.js",
  "/js/know/practice-extras.js",
  "/js/study/stop-rules.js",
  "/js/study/session-size.js",
  "/js/lx/tier-badge.js",
  "/js/study/path-layout.js",
  "/js/study/after-answer.js",
  "/js/study/rule-examples.js",
  "/js/study/learn-more.js",
  "/js/study/learn-senses.js",
  "/js/study/reword.js",
  "/js/study/idea-parts.js",
  "/js/study/concept-picture.js",
  "/js/study/concept-shape.js",
  "/js/study/shape-marks.js",
  "/js/lx/brands.js",
  "/js/lx/motion.js",
  "/js/character/character.js",
  "/js/character/firsts.js",
  "/js/character/ink.js",
  "/js/character/ink-tokens.js",
  "/js/character/stand.js",
  "/js/character/speaking.js",
  "/js/character/splash-run.js",
  "/js/character/theme-wipe.js",
  "/js/character/rig/kit/speech.js",
  "/js/character/rig/splash/splash.js",
  "/js/character/rig/kit/anim.js",
  "/js/character/rig/kit/acting.js",
  "/js/character/rig/kit/geom.js",
  "/js/character/rig/kit/flat.js",
  "/js/character/rig/kit/face.js",
  "/js/character/rig/kit/liquid.js",
  "/js/character/rig/kit/svg.js",
  "/js/character/rig/inkdrop/inkdrop.js",
  "/js/character/rig/inkdrop/poses.js",
  "/js/character/rig/inkdrop/shapes.js",
  "/js/character/rig/inkdrop/clips.js",
  "/js/character/rig/inkdrop/liquid-clips.js",
  "/js/character/rig/inkdrop/tinta.js",
  "/js/character/rig/inkdrop/states-retention.js",
  "/js/character/rig/inkdrop/states-places.js",
  "/js/character/rig/inkdrop/today-throw.js",
  "/js/character/rig/inkdrop/read-line.js",
  "/js/character/rig/inkdrop/poke.js",
  "/js/character/rig/inkdrop/hop-to.js",
  "/js/character/rig/inkdrop/idle-motion.js",
  "/js/character/rig/inkdrop/held.js",
  "/js/character/sharpen.js",
  "/js/character/rig/inkdrop/throw.js",
  "/js/character/rig/splat/field.js",
  "/js/character/rig/splat/throw.js",
  "/js/character/rig/splat/acts.js",
  "/js/lx/theme.js",
  "/js/lx/theme-presets.js",
  "/js/lx/theme-flags.js",
  "/js/lx/theme-motifs.js",
  "/js/lx/theme-names.js",
  "/js/lx/parts.js",
  "/js/lx/css-safety.js",
  "/js/lx/look-rules.js",
  "/js/lx/look-account.js",
  "/js/lx/retry.js",
  "/js/lx/appearance.js",
  "/js/shell/look-watch.js",
  "/js/shell/settings-email.js",
  "/js/shell/settings-report.js",
  "/js/shell/new-version.js",
  "/js/study/content.js",
  "/js/study/written.js",
  "/js/study/pack-words.js",
  "/js/study/pack-format.js",
  "/js/study/pack-items.js",
  "/js/study/pack-notes.js",
  "/js/study/notes.js",
  "/js/study/notes-worker.js",
  "/js/study/deck.js",
  "/js/lang/common-words.js",
  "/js/study/deck-steps.js",
  "/js/study/pack-audio.js",
  "/js/study/keep-clips.js",
  "/js/study/clips.js",
  "/js/study/audio-bytes.js",
  "/js/study/packs.js",
  "/js/study/pack-hash-worker.js",
  "/js/study/pack-put-worker.js",
  "/js/study/grammar.js",
  "/js/study/pack-authoring.js",
  "/js/study/pack-changes.js",
  "/js/lx/device-label.js",
  "/js/study/learning.js",
  "/js/packs/index.js",
  "/js/packs/starter-word-order.js",
  "/js/lang/index.js",
  "/js/lang/own-languages.js",
  "/js/lang/grammar.js",
  "/js/lang/en.js",
  "/js/lang/nl.js",
  "/js/lang/af.js",
  "/js/lang/ar.js",
  "/js/lang/az.js",
  "/js/lang/be.js",
  "/js/lang/bg.js",
  "/js/lang/br.js",
  "/js/lang/bs.js",
  "/js/lang/ca.js",
  "/js/lang/ckb.js",
  "/js/lang/cs.js",
  "/js/lang/cy.js",
  "/js/lang/da.js",
  "/js/lang/de.js",
  "/js/lang/el.js",
  "/js/lang/eo.js",
  "/js/lang/es.js",
  "/js/lang/et.js",
  "/js/lang/eu.js",
  "/js/lang/fa.js",
  "/js/lang/fi.js",
  "/js/lang/fr.js",
  "/js/lang/fy.js",
  "/js/lang/ga.js",
  "/js/lang/gd.js",
  "/js/lang/gl.js",
  "/js/lang/gu.js",
  "/js/lang/haw.js",
  "/js/lang/he.js",
  "/js/lang/hi.js",
  "/js/lang/hr.js",
  "/js/lang/ht.js",
  "/js/lang/hu.js",
  "/js/lang/hy.js",
  "/js/lang/id.js",
  "/js/lang/is.js",
  "/js/lang/it.js",
  "/js/lang/ja.js",
  "/js/lang/ka.js",
  "/js/lang/kk.js",
  "/js/lang/kmr.js",
  "/js/lang/ko.js",
  "/js/lang/la.js",
  "/js/lang/lb.js",
  "/js/lang/lt.js",
  "/js/lang/lv.js",
  "/js/lang/mk.js",
  "/js/lang/mr.js",
  "/js/lang/ms.js",
  "/js/lang/mt.js",
  "/js/lang/nb.js",
  "/js/lang/ne.js",
  "/js/lang/pa.js",
  "/js/lang/pl.js",
  "/js/lang/ps.js",
  "/js/lang/pt.js",
  "/js/lang/readings.js",
  "/js/lang/romaji.js",
  "/js/lang/ro.js",
  "/js/lang/ru.js",
  "/js/lang/sk.js",
  "/js/lang/sl.js",
  "/js/lang/sq.js",
  "/js/lang/sr.js",
  "/js/lang/sv.js",
  "/js/lang/sw.js",
  "/js/lang/th.js",
  "/js/lang/tl.js",
  "/js/lang/tr.js",
  "/js/lang/uk.js",
  "/js/lang/ur.js",
  "/js/lang/uz.js",
  "/js/lang/vi.js",
  "/js/lang/yi.js",
  "/js/lang/yue.js",
  "/js/lang/zh.js",
  "/js/lang/zh-Hant.js",
  "/js/shell/page-slide.js",
  "/js/lang/flags.js",
  "/js/study/pack-corrections.js",
  "/js/lx/literal-case.js",
  "/js/study/progress.js",
  "/js/study/done.js",
  "/js/study/scheduler.js",
  "/js/study/frequency.js",
  "/vendor/ts-fsrs/index.mjs",
  "/js/study/attribute.js",
  "/js/study/plan.js",
  "/js/study/warm-idle.js",
  "/js/study/new-words.js",
  "/js/study/plan-kept.js",
  "/js/lang/not-first.nl.js",
  "/js/lang/form-concepts.js",
  "/js/lang/form-senses.nl.js",
  "/js/lang/not-a-choice.nl.js",
  "/js/lang/idea-parts.nl.js",
  "/js/lang/literal-ok.nl.js",
  "/js/lang/idea-parts.es.js",
  "/js/lang/literal-ok.es.js",
  "/js/lang/idea-parts.fr.js",
  "/js/lang/literal-ok.fr.js",
  "/js/lang/idea-parts.de.js",
  "/js/lang/literal-ok.de.js",
  "/js/lang/idea-parts.pt.js",
  "/js/lang/literal-ok.pt.js",
  "/js/lang/idea-parts.it.js",
  "/js/lang/literal-ok.it.js",
  "/js/lang/literal-ok.ru.js",
  "/js/lang/literal-ok.ja.js",
  "/js/study/path.js",
  "/js/study/lesson.js",
  "/js/study/pictograms.js",
  "/js/study/pictures.js",
  "/js/study/path-place.js",
  "/js/study/session.js",
  "/js/study/placement.js",
  "/js/study/gap-marks.js",
  "/js/study/typed.js",
  "/js/study/subjects.js",
  "/js/lang/subjects.js",
  "/js/study/settings.js",
  "/js/study/script.js",
  "/js/study/voice.js",
  "/js/study/speaking.js",
  "/js/shell/settings-voice.js",
  "/js/shell/settings-language.js",
  "/css/lx/know.css?v=755",
  "/css/lx/redesign.css?v=755",
  "/css/lx/study-screens.css?v=755",
  "/css/lx/path-page.css?v=755",
  "/css/lx/learn.css?v=755",
  "/css/lx/vocab.css?v=755",
  "/js/vocab/badge.js",
  "/js/vocab/grade.js",
  "/js/vocab/hub-data.js",
  "/js/vocab/hub-page.js",
  "/js/vocab/judge.js",
  "/js/vocab/learn.js",
  "/js/vocab/memory.js",
  "/js/vocab/questions.js",
  "/js/vocab/reviews.js",
  "/js/vocab/session-page.js",
  "/js/vocab/sets.js",
  "/js/vocab/turns.js",
  "/js/read/book-format.js",
  "/js/read/bank.js",
  "/audio/starter-word-order/manifest.json",
  "/audio/silence.mp3",
  "/js/lx/hash.js",
  "/js/sync.js",
  "/js/speech/speech.js",
  "/js/speech/match.js",
  "/js/speech/errors.js",
  "/js/speech/guard.js",
  "/js/speech/probe-guard.js",
  "/js/speech/browser.js",
  "/js/speech/mic.js",
  "/js/lx/audio-session.js",
  "/js/speech/capture-worklet.js",
  "/js/speech/models.js",
  "/js/speech/store.js",
  "/js/speech/whisper.js",
  "/js/speech/whisper-worker.js",
  // With every module it imports: settings.js imports it, so without them the app can't start offline.
  "/vendor/simplewebauthn/index.js",
  "/vendor/simplewebauthn/helpers/base64URLStringToBuffer.js",
  "/vendor/simplewebauthn/helpers/browserSupportsPasskeys.js",
  "/vendor/simplewebauthn/helpers/browserSupportsWebAuthn.js",
  "/vendor/simplewebauthn/helpers/browserSupportsWebAuthnAutofill.js",
  "/vendor/simplewebauthn/helpers/bufferToBase64URLString.js",
  "/vendor/simplewebauthn/helpers/getBrowserCapabilities.js",
  "/vendor/simplewebauthn/helpers/identifyAuthenticationError.js",
  "/vendor/simplewebauthn/helpers/identifyRegistrationError.js",
  "/vendor/simplewebauthn/helpers/identifySignalError.js",
  "/vendor/simplewebauthn/helpers/isValidDomain.js",
  "/vendor/simplewebauthn/helpers/platformAuthenticatorIsAvailable.js",
  "/vendor/simplewebauthn/helpers/toAuthenticatorAttachment.js",
  "/vendor/simplewebauthn/helpers/toPublicKeyCredentialDescriptor.js",
  "/vendor/simplewebauthn/helpers/webAuthnAbortService.js",
  "/vendor/simplewebauthn/helpers/webAuthnError.js",
  "/vendor/simplewebauthn/methods/sendSignal.js",
  "/vendor/simplewebauthn/methods/startAuthentication.js",
  "/vendor/simplewebauthn/methods/startRegistration.js",
  "/vendor/simplewebauthn/types/index.js",
  "/vendor/simplewebauthn/types/dom.js",
  "/icons/icon.svg",
  "/icons/install-phone.svg",
  "/icons/icon-192.png",
  "/fonts/instrument-sans-var.woff2",
  "/fonts/onest-var-latin.woff2",
  "/fonts/onest-var-cyrillic.woff2",
  "/fonts/geist-mono-var-latin.woff2",
  "/fonts/literata-semibold.woff2",
];
const NEVER_CACHE = [
  "/api/",
  "/mcp",
  "/authorize",
  "/login",
  "/_gate",
  "/upload/",
  "/token",
  "/register",
  "/.well-known/",
  // The speech models: public/js/speech/store.js downloads and keeps them in its own cache, never here.
  "/models/",
  // The word pictures: study/pictures.js keeps them in its own cache, under names carrying their hashes, across deploys.
  "/pictograms/",
];
// The speech model's libraries live in the speech cache beside the model (store.js), so a new app version doesn't
// throw them away while the model stays.
const SPEECH_CACHE = "lx-speech-v1";
const SPEECH_LIBRARIES = ["/vendor/transformers/", "/vendor/ort/"];
// A script's own font (Noto Arabic, Hebrew, Nastaliq) is fetched only by a page that shows those letters, so it isn't
// in the shell; once fetched it's kept in its own cache, which a new app version leaves alone, so it works offline.
const FONT_CACHE = "lx-fonts-v1";
// The Words card's pile had a physics engine of its own, kept in this cache (Rapier, 3.4 MB) until 9 Nov 2026: no longer used, so it goes.
const OLD_PHYSICS_CACHE = "lx-physics-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL).then(() => keepRecordings(cache)))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // Only older copies of the shell, and the pile's old physics; the speech cache (and anything else) stays.
      .then((keys) => Promise.all(keys.filter((key) => (key.startsWith("shell-") && key !== VERSION) || key === OLD_PHYSICS_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  if (NEVER_CACHE.some((prefix) => url.pathname.startsWith(prefix))) return;

  if (event.request.mode === "navigate") {
    // Network first for pages, so a deploy shows up at once; the cached shell when offline.
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Only the shell itself is cached as the offline page (never a storage callback or another page).
          // A redirect (to sign-in, when signed out) is never cached as the app.
          if (response.ok && !response.redirected && url.pathname === "/app/") {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put("/app/", copy));
          }
          return response;
        })
        .catch(() => caches.match("/app/")),
    );
    return;
  }

  // A library recording is kept by voice.js once it has played (lx-audio-v1); the browser asks for it in byte ranges.
  if (url.pathname.startsWith("/library/audio/")) return;

  // Static files: network first, so a deploy is live on the next load; the cached copy only when offline.
  // (Cache-first would keep running the previous app code after every deploy.)
  const into = cacheOf(url);
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Only a whole file (a part, 206, can't be cached).
        if (response.status === 200) {
          const copy = response.clone();
          caches.open(into).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      // Offline: the kept copy, and for a request asking for a range (an audio element's), the part asked for.
      .catch(() => caches.match(event.request).then((kept) => (kept && event.request.headers.has("range") ? partOf(kept, event.request.headers.get("range")) : kept))),
  );
});

// Which cache keeps a file (null: none, the network only): the speech libraries' and the fonts' own, else the shell's.
// The API, sign-in and the rest of NEVER_CACHE, other sites, and the library's recordings (voice.js keeps those) never.
function cacheOf(url) {
  if (url.origin !== location.origin || NEVER_CACHE.some((prefix) => url.pathname.startsWith(prefix)) || url.pathname.startsWith("/library/audio/")) return null;
  return SPEECH_LIBRARIES.some((prefix) => url.pathname.startsWith(prefix)) ? SPEECH_CACHE : url.pathname.startsWith("/fonts/noto-") ? FONT_CACHE : VERSION;
}

// A first open (shell/main.js): the files the page loaded before this worker took it, kept as if they'd come through
// here (the language's flag, a script's font), so the app opens offline as it looked. Paths on this site only, each
// kept where a fetch would keep it, a whole 200 only; what's kept already stays.
self.addEventListener("message", (event) => {
  // Which version this worker is (shell/new-version.js asks the one that has just taken its page), on the port it was given.
  if (event.data?.ask === "version") {
    event.ports?.[0]?.postMessage({ version: VERSION });
    return;
  }
  const keep = event.data?.keep;
  if (!Array.isArray(keep)) return;
  event.waitUntil(
    (async () => {
      for (const path of keep.slice(0, 2000)) {
        if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) continue;
        const url = new URL(path, location.origin);
        const into = cacheOf(url);
        if (!into || url.pathname === "/app/" || (await caches.match(url.href))) continue;
        try {
          const response = await fetch(url.href, { credentials: "same-origin" });
          if (response.status === 200) await (await caches.open(into)).put(url.href, response);
        } catch {
          // The network's gone already: nothing more to keep.
          return;
        }
      }
    })(),
  );
});

// The starter's recordings inside the app (public/audio/), kept whole with the shell so a card plays offline: every clip
// its manifests in SHELL name. One that can't be fetched is left out and never stops the install (test-sw-shell.mjs
// holds that each one is there).
async function keepRecordings(cache) {
  const clips = new Set();
  for (const path of SHELL.filter((p) => /^\/audio\/[^/]+\/manifest\.json$/.test(p))) {
    try {
      const manifest = await (await cache.match(path)).json();
      const base = path.slice(0, path.lastIndexOf("/"));
      for (const voice of Object.values(manifest.voices ?? {}))
        for (const group of [voice.items, voice.words])
          for (const entry of Object.values(group ?? {}))
            if (typeof entry?.src === "string" && /^[\w-]+(\/[\w-]+)*\.(mp3|m4a)$/.test(entry.src)) clips.add(`${base}/${entry.src}`);
    } catch {
      // A manifest that won't read keeps nothing more.
    }
  }
  await Promise.allSettled([...clips].map((url) => cache.add(url)));
}

// The part of a kept file a request asks for (an audio element asks for ranges, and Safari plays nothing without a
// 206): those bytes, the whole file for a range it can't read, or 416 for one past the end.
async function partOf(response, range) {
  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  const asked = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!asked || (asked[1] === "" && asked[2] === "")) return new Response(bytes, { status: 200, headers: response.headers });
  const start = asked[1] === "" ? Math.max(0, size - Number(asked[2])) : Number(asked[1]);
  const end = asked[1] === "" || asked[2] === "" ? size - 1 : Math.min(Number(asked[2]), size - 1);
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

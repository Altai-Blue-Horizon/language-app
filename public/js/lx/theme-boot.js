// Applies the saved appearance before the first paint, so a light theme or a custom look never flashes in after the
// default. A classic (blocking) script: load it in <head>, before the stylesheets. theme.js takes over once the
// page's modules run and reuses these two stylesheets through window.lxThemeSheets. The stored CSS was checked by
// theme.js when it was saved (and is checked again there on load). Images come later, from IndexedDB. On a page
// opened with ?safe only the theme and presets apply.
//
// It also keeps the app from zooming where the page's viewport says so (the app and signing in): iOS lets people pinch
// whatever the viewport says, so its gesture events are refused here. Text gets bigger through Settings' text size.
// Every file the page loads is listed (the app's first open hands the list to its service worker: shell/main.js), and
// the app loads more than the browser's default 250.
if (window.performance && performance.setResourceTimingBufferSize) performance.setResourceTimingBufferSize(2000);

(function () {
  var viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport || !/user-scalable=no/.test(viewport.getAttribute("content") || "")) return;
  var refuse = function (event) {
    event.preventDefault();
  };
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (type) {
    document.addEventListener(type, refuse, { passive: false });
  });
})();

(function () {
  // The default theme's tokens (theme-presets.js DEFAULT_THEME), for the first paint of a device with nothing saved. Written from readyTokens;
  // scripts/test-themes.mjs refuses any difference.
  var DEFAULT_READY = {
    id: "abh",
    base: "paper",
    tokens: {
      "--canvas": "#ffffff",
      "--chrome": "#f8f9fa",
      "--well": "#f4f5f7",
      "--fill": "rgba(250, 251, 251, 0.94)",
      "--fill-hover": "rgba(238, 240, 243, 0.96)",
      "--fill-active": "rgba(228, 232, 236, 0.96)",
      "--hair": "rgba(51, 78, 104, 0.08)",
      "--edge": "rgba(51, 78, 104, 0.14)",
      "--edge-strong": "rgba(51, 78, 104, 0.26)",
      "--ink-1": "#1e3d58",
      "--ink-2": "#5b6f82",
      "--ink-3": "#627281",
      "--ink-4": "#adb9c4",
      "--solid": "#132b3f",
      "--solid-hover": "#304557",
      "--on-solid": "#ffffff",
      "--ring": "rgba(19, 43, 63, 0.5)",
      "--selection": "rgba(19, 43, 63, 0.12)",
      "--highlight": "rgba(184, 130, 42, 0.16)",
      "--highlight-edge": "rgba(184, 130, 42, 0.45)",
      "--highlight-mark": "#b8822a",
      "--backdrop": "rgba(9, 26, 40, 0.32)",
      "--go": "#2c5a80",
      "--go-deep": "#013456",
      "--on-go": "#ffffff",
      "--bar-edge": "rgba(255, 255, 255, 0.7)",
      "--tab-on": "#936200",
      "--tab-bubble-edge": "rgba(147, 98, 0, 0.2)",
      "--m-right": "#0b6fb3",
      "--m-right-bg": "rgba(11, 111, 179, 0.09)",
      "--m-right-edge": "rgba(11, 111, 179, 0.36)",
      "--m-wrong": "#c2410c",
      "--m-wrong-bg": "rgba(194, 65, 12, 0.08)",
      "--m-wrong-edge": "rgba(194, 65, 12, 0.36)",
      "--m-slipping": "#7a5a00",
      "--m-slipping-bg": "rgba(122, 90, 0, 0.16)",
      "--m-slipping-edge": "rgba(122, 90, 0, 0.45)",
      "--m-new-bg": "rgba(30, 61, 88, 0.06)",
      "--m-new-edge": "rgba(30, 61, 88, 0.34)",
      "--m-hint-edge": "rgba(51, 78, 104, 0.34)",
      "--m-moved-mark": "rgba(232, 206, 222, 0.85)",
      "--m-moved-line": "#9a3f80",
      "--strength-0": "rgba(51, 78, 104, 0.08)",
      "--strength-1": "rgba(51, 78, 104, 0.22)",
      "--strength-2": "rgba(51, 78, 104, 0.42)",
      "--strength-3": "rgba(51, 78, 104, 0.66)",
      "--strength-4": "#1e3d58",
      "--tinta-ink": "#2c5a80",
      "--progress-ink": "#2c5a80"
    },
  };

  // The NGO's after-dark theme (theme-presets.js abh-night), the same way: the site's own pages put it on when the phone is dark.
  var NIGHT_READY = {
    id: "abh-night",
    base: "graphite",
    tokens: {
      "--canvas": "#1e3d58",
      "--chrome": "#27445e",
      "--well": "#2d4963",
      "--fill": "rgba(54, 81, 105, 0.88)",
      "--fill-hover": "rgba(66, 91, 114, 0.92)",
      "--fill-active": "rgba(78, 102, 123, 0.92)",
      "--hair": "rgba(228, 229, 227, 0.09)",
      "--edge": "rgba(228, 229, 227, 0.14)",
      "--edge-strong": "rgba(228, 229, 227, 0.26)",
      "--ink-1": "#f7f5f0",
      "--ink-2": "#b7c2ca",
      "--ink-3": "#a3b3c1",
      "--ink-4": "#63778a",
      "--solid": "#faf8f5",
      "--solid-hover": "#d8dcde",
      "--on-solid": "#091a28",
      "--ring": "rgba(250, 248, 245, 0.6)",
      "--selection": "rgba(250, 248, 245, 0.18)",
      "--highlight": "rgba(169, 198, 219, 0.18)",
      "--highlight-edge": "rgba(169, 198, 219, 0.5)",
      "--highlight-mark": "#a9c6db",
      "--backdrop": "rgba(0, 0, 0, 0.62)",
      "--go": "#f6ca71",
      "--go-deep": "#c89d43",
      "--on-go": "#030a12",
      "--bar-edge": "rgba(255, 255, 255, 0.13)",
      "--tab-on": "#b6d3e8",
      "--tab-bubble-edge": "rgba(182, 211, 232, 0.28)",
      "--m-right": "#84c9ff",
      "--m-right-bg": "rgba(132, 201, 255, 0.14)",
      "--m-right-edge": "rgba(132, 201, 255, 0.42)",
      "--m-wrong": "#fead9b",
      "--m-wrong-bg": "rgba(254, 173, 155, 0.14)",
      "--m-wrong-edge": "rgba(254, 173, 155, 0.45)",
      "--m-slipping": "#f2d25c",
      "--m-slipping-bg": "rgba(242, 210, 92, 0.13)",
      "--m-slipping-edge": "rgba(242, 210, 92, 0.4)",
      "--m-new-bg": "rgba(247, 245, 240, 0.08)",
      "--m-new-edge": "rgba(247, 245, 240, 0.34)",
      "--m-hint-edge": "rgba(228, 229, 227, 0.34)",
      "--m-moved-mark": "rgba(114, 97, 133, 0.85)",
      "--m-moved-line": "#d98cc0",
      "--strength-0": "rgba(228, 229, 227, 0.08)",
      "--strength-1": "rgba(228, 229, 227, 0.22)",
      "--strength-2": "rgba(228, 229, 227, 0.42)",
      "--strength-3": "rgba(228, 229, 227, 0.66)",
      "--strength-4": "#f7f5f0",
      "--tinta-ink": "#7b97ab",
      "--progress-ink": "#8daabe"
    },
  };

  // The site's own pages (signing in) follow the phone's light or dark, never a saved look: the NGO's two themes (Rafael, 10 Dec 2026),
  // Blue Horizon by day and Altai night after dark.
  var siteLook = document.documentElement.hasAttribute("data-site-look");
  var saved = null;
  if (siteLook) {
    var dark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
    saved = dark ? { version: 1, theme: "abh-night", ready: NIGHT_READY } : { version: 1, theme: "abh", ready: DEFAULT_READY };
  } else {
    try {
      saved = JSON.parse(localStorage.getItem("lx.appearance.v1") || "null");
    } catch (e) {}
  }
  // Nothing saved yet: the theme a new learner starts with (theme-presets.js DEFAULT_THEME, Blue Horizon: Rafael, 7 Dec 2026), its tokens
  // as readyTokens works them out (this script can't: scripts/test-themes.mjs holds the two the same).
  if (!saved || saved.version !== 1) saved = { version: 1, theme: "abh", ready: DEFAULT_READY };

  // Absent attributes mean the defaults, so only saved values need setting here.
  var root = document.documentElement;
  // A ready-made theme (lx/theme-presets.js) sits on its base's rules, Graphite or Paper, with its own tokens over them, kept here by
  // theme.js when it was picked (this script can't work them out).
  var ready = saved.ready && saved.ready.id === saved.theme && /^(graphite|paper)$/.test(saved.ready.base) ? saved.ready : null;
  if (typeof saved.theme === "string") root.setAttribute("data-theme", ready ? ready.base : saved.theme);
  if (ready) root.setAttribute("data-ready", ready.id);
  var presets = saved.presets || {};
  for (var name in presets) {
    if (/^[a-z]+$/.test(name) && typeof presets[name] === "string") root.setAttribute("data-" + name, presets[name]);
  }

  // ?safe: the look is kept but not applied, so a look that broke the page can be fixed or reset.
  if (/[?&]safe(=|&|$)/.test(location.search)) {
    root.setAttribute("data-safe-mode", "");
    return;
  }
  var look = (!siteLook && saved.look) || {};
  if (!("adoptedStyleSheets" in document)) return;
  try {
    var sheets = (window.lxThemeSheets = { ready: new CSSStyleSheet(), tokens: new CSSStyleSheet(), css: new CSSStyleSheet() });
    // The same test as look-rules.js breaksOut: no ; { } outside quotes, no open quote, line break or trailing \\.
    var quoted = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g;
    var sheetOf = function (tokens) {
      var lines = [];
      for (var token in tokens) {
        var value = String(tokens[token]);
        if (/^--[a-z][a-z0-9-]{0,63}$/.test(token) && !/[;{}"'\n\r]|\\$/.test(value.replace(quoted, ""))) lines.push(token + ": " + value + ";");
      }
      // Same as theme.js's tokenSheetText.
      return lines.length ? ":root {" + lines.join(" ") + "}" : "";
    };
    sheets.ready.replaceSync(ready ? sheetOf(ready.tokens || {}) : "");
    // Its scene (a motif's picture) held unseen until it has decoded, then let go to fade in (components.css data-scene-waiting; theme.js
    // holdPicture takes over, sharing what's decoded).
    var picture = ready && /^url\("(\/themes\/[^"]+)"\)$/.exec(String((ready.tokens || {})["--scene"] || ""));
    if (picture) {
      var url = picture[1];
      window.__lxPictureHeld = url;
      root.setAttribute("data-scene-waiting", "");
      var img = new Image();
      img.src = url;
      var letGo = function (decoded) {
        return function () {
          if (decoded) (window.__lxPicturesShown = window.__lxPicturesShown || new Set()).add(url);
          if (window.__lxPictureHeld === url) root.removeAttribute("data-scene-waiting");
        };
      };
      (typeof img.decode === "function" ? img.decode() : Promise.reject()).then(letGo(true), letGo(false));
    }
    sheets.tokens.replaceSync(sheetOf(look.tokens || {}));
    sheets.css.replaceSync(typeof look.css === "string" ? look.css : "");
    document.adoptedStyleSheets = document.adoptedStyleSheets.concat([sheets.ready, sheets.tokens, sheets.css]);
  } catch (e) {}
})();

// The first frame and the splash (js/character/splash-run.js runs it), decided here before the first paint, so the first
// frame (static markup in app/index.html, the same picture as iOS's launch image) is the first thing drawn. The installed
// app, and a newcomer's first run in a browser tab; never off /app/.
// - "hold", every start but the day's first: the first frame stays until the app has drawn (<html data-app-drawn>, from
//   shell/main.js), then fades. Without it, iOS's launch image gives way to black, loading words and an empty frame.
//   Not on a reload: nothing comes before one, and the app is already what's on the screen.
// - "play", the day's first open: the first frame holds the same way, and then the splash plays (splash-run.js).
// - "still" (the day's first, with Animations Off, or a device asking for reduced motion under Match device): its last
//   frame for half a second.
// - A newcomer in a browser tab ("hold"): the app holds its start until the first run comes in whole (shell/main.js mayNeedWelcome: neither
//   lx.welcome.v1 nor lx.learning.v1 kept yet), and the first frame is what that hold shows, then it fades into the first question. With the
//   bare canvas there, a light phone's sign-up page gave way to most of a second of black, then the dark app.
// The day starts at 4 am, as the streak's does.
//
// Until splash-run.js takes over a playing splash (it marks the overlay data-run), its promises are kept here, so none
// of them waits for the app's code to arrive: a press or a key ends it, and that press never reaches the app under it
// (the overlay stays, invisible, until the press is over); the still goes half a second after the first paint (it
// never needs splash-run.js); and one the app's code hasn't ended or started within 6 s steps aside, since the app is
// what matters (its "Loading…" is underneath).
(function () {
  // The drop's splash, played on the day's first open: off while the app has no character (lx/ui.js CHARACTER_SHOWN).
  var CHARACTER_SPLASH = false;
  try {
    if (location.pathname.indexOf("/app") !== 0) return;
    var installed = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    var newcomer = !installed && !localStorage.getItem("lx.welcome.v1") && !localStorage.getItem("lx.learning.v1");
    if (!installed && !newcomer) return;
    var now = new Date(Date.now() - 4 * 3600 * 1000);
    var day = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    var root = document.documentElement;
    var motion = root.getAttribute("data-motion") || "system";
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var still = motion === "off" || (motion !== "on" && reduced);
    var mode;
    if (newcomer) mode = "hold";
    else if (localStorage.getItem("lx.splash.day") === day) {
      var entry = window.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (!entry || entry.type !== "navigate") return;
      mode = "hold";
    } else {
      localStorage.setItem("lx.splash.day", day);
      // No splash for now (Rafael, 10 Dec 2026): it was the drop's, and the drop is off every screen until our own mascot comes
      // (parked/README.md, item 24). The day's first open holds the first frame, the NGO's mark, like every other.
      mode = CHARACTER_SPLASH ? (still ? "still" : "play") : "hold";
    }
    root.setAttribute("data-splash", mode);
    // iOS starts the page a screen tall and takes the status bar off it about 90 ms later, so the first paint would draw the
    // first frame lower than the launch image has it, and then jump. The height it settled at last time holds it in place
    // from the first paint. (A new install's first open has to find that out.)
    var heights = JSON.parse(localStorage.getItem("lx.splash.heights") || "{}");
    var openedWide = innerWidth;
    // (A tab has no launch image to match: no height from before, and none kept from it, below.)
    if (installed && heights[openedWide]) root.style.setProperty("--lx-splash-height", heights[openedWide] + "px");
    window.addEventListener("resize", function () {
      if (innerWidth !== openedWide) root.style.removeProperty("--lx-splash-height"); // turned
    });
  } catch (e) {
    return;
  }

  var overlay = function () {
    return document.querySelector(".lx-splash");
  };
  var takenOver = function () {
    var o = overlay();
    return Boolean(o && o.hasAttribute("data-run"));
  };
  var listen = function (types, fn, on) {
    types.forEach(function (type) {
      if (on) window.addEventListener(type, fn, true);
      else window.removeEventListener(type, fn, true);
    });
  };
  var PRESSES = ["pointerdown", "keydown"], ENDS = ["pointerup", "pointercancel", "keyup"];
  var later = function () {
    setTimeout(off, 60);
  };
  function off() {
    listen(PRESSES, press, false);
    listen(ENDS, later, false);
    if (takenOver()) return;
    var o = overlay();
    if (o) o.remove();
    root.removeAttribute("data-splash");
  }
  function press() {
    listen(PRESSES, press, false);
    if (takenOver()) return; // splash-run.js ends it (through motion.js, which hears the same press)
    var o = overlay();
    if (o) o.setAttribute("data-ended", "");
    listen(ENDS, later, true);
    setTimeout(off, 1500);
  }
  // The fade into the app, the same as splash-run.js's: the overlay's opacity (its own layer, splash.css), set each frame on a clock that
  // moves at most one frame's worth (34 ms) a frame, so a busy main thread holds the fade where it is and it carries on from there; the
  // overlay goes on the frame after it's clear. On a phone, a CSS transition run on its own clock with a 260 ms timer either showed its first
  // frame half way through (its clock had run on while the app finished drawing) or none at all (the timer came first: a cut to the app).
  function fadeAway(o, done) {
    var gone = false, t = 0, last = 0;
    var finish = function () {
      if (gone) return;
      gone = true;
      done();
    };
    o.setAttribute("data-going", "");
    setTimeout(finish, 3000); // whatever comes, it never stays
    var frame = function (now) {
      if (gone || !o.isConnected || o.hasAttribute("data-ended")) return;
      if (last) t += Math.min(34, Math.max(0, now - last));
      last = now;
      var x = Math.min(1, t / 250);
      o.style.opacity = String(Math.round((1 - x) * (1 - x) * 1000) / 1000); // ease-out
      // A theme that colors Tinta: the drop's ink eases from the default into it as it goes (splash.css, character/ink.js).
      o.style.setProperty("--lx-splash-ink", String(Math.round(x * x * (3 - 2 * x) * 1000) / 1000));
      requestAnimationFrame(x >= 1 ? finish : frame);
    };
    requestAnimationFrame(frame);
  }
  listen(PRESSES, press, true);
  // Stepping aside, for a splash its code never took over: a still goes as it came; anything else fades into the app as every other does,
  // never with a cut.
  var stepAside = function () {
    var o = overlay();
    if (takenOver() || (o && (o.hasAttribute("data-ended") || o.hasAttribute("data-going")))) return;
    if (mode === "still" || !o) off();
    else fadeAway(o, off);
  };
  // When: a still after half a second. Anything else at 6 s if the app has drawn by then, else as soon as it has (it never fades into an app
  // half drawn: a slow first load once showed Home's frame with its cards still coming in), and at 12 s whatever happens.
  var since = window.performance ? performance.now() : 0;
  var past6 = false;
  if (mode === "still") setTimeout(stepAside, Math.max(0, 500 - since));
  else {
    setTimeout(function () {
      past6 = true;
      if (root.hasAttribute("data-app-drawn")) stepAside();
    }, Math.max(0, 6000 - since));
    setTimeout(stepAside, Math.max(0, 12000 - since));
  }
  // The app has drawn: the page's height is known for next time, and a held first frame fades over it (fadeAway); one past its 6 s steps aside.
  new MutationObserver(function (records, watching) {
    if (!root.hasAttribute("data-app-drawn")) return;
    watching.disconnect();
    try {
      if (installed) {
        heights[innerWidth] = innerHeight;
        localStorage.setItem("lx.splash.heights", JSON.stringify(heights));
      }
    } catch (e) {}
    if (past6) return stepAside();
    if (mode !== "hold") return;
    var o = overlay();
    if (!o || o.hasAttribute("data-ended") || o.hasAttribute("data-going")) return;
    if (still) return off();
    fadeAway(o, off);
  }).observe(root, { attributes: true, attributeFilter: ["data-app-drawn"] });
  // A newcomer's hold: the first run is the first page, so the splash fades over it the frame after it comes in whole (shell/welcome.js puts
  // it on <body> with its flags drawn), not once Home is drawn under it as well (most of a second later). Only <body>'s own children are
  // watched, never the whole page as it's built.
  if (newcomer) {
    var welcomed = function (records, watching) {
      if (!document.querySelector("body > .lx-welcome")) return;
      watching.disconnect();
      var o = overlay();
      if (!o || o.hasAttribute("data-ended") || o.hasAttribute("data-going")) return;
      if (still) return off();
      // The fade runs on the compositor (an opacity animation), not on fadeAway's clock: the app builds Home under the first run right after
      // it, most of a second of the main thread, and a clock that moves only with the page's frames stood a fifth of a second on its first
      // step (begun at once) or began that much later (begun after it). An animation starts when its first frame is shown, so never part way.
      requestAnimationFrame(function () {
        if (!o.animate) return fadeAway(o, off);
        o.setAttribute("data-going", "");
        var gone = false;
        var finish = function () {
          if (gone) return;
          gone = true;
          off();
        };
        o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "forwards" }).finished.then(finish, finish);
        setTimeout(finish, 3000); // whatever comes, it never stays
      });
    };
    var watchBody = function () {
      new MutationObserver(welcomed).observe(document.body, { childList: true });
    };
    if (document.body) watchBody();
    else
      new MutationObserver(function (records, watching) {
        if (!document.body) return;
        watching.disconnect();
        watchBody();
      }).observe(root, { childList: true });
  }
})();

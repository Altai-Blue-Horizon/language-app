// Putting Lexicommons on your Home Screen: Settings → Add to Home Screen (#settings/install, or #settings/install/<id>
// for one device's steps), the row Today shows on a phone that hasn't added it yet, and whether it's installed.
// Which device and browser this is, and each one's steps, come from install-guide.js (pure). Where the browser offers
// its own install prompt (Chrome and Edge, beforeinstallprompt), the page's first button is that prompt.

import * as ui from "../lx/ui.js";
import { el } from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { BUTTONS, PLATFORMS, detect, platformById } from "./install-guide.js";
import { t } from "../lx/i18n.js";


/** Whether Lexicommons is open as an installed app (from the Home Screen, the Dock, or as an app window). */
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;

/** This device and browser: install-guide.js detect() on what the browser says about itself. */
export const thisDevice = () => detect({ ua: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints ?? 0, standalone: isInstalled() });

/** One step, its buttons drawn as their glyph and name. */
function stepNode(pieces, n) {
  return el(
    "li",
    { part: "install-step" },
    el("span", { class: "lx-step-n", "aria-hidden": "true" }, String(n)),
    el(
      "span",
      { class: "lx-step-text" },
      pieces.map((piece) => (typeof piece === "string" ? piece : el("span", { part: "install-key" }, icon(BUTTONS[piece.key] ?? "more"), piece.label))),
    ),
  );
}

/** A device's steps, as a numbered list. */
export const installSteps = (platform) => el("ol", { part: "install-steps", "aria-label": platform.title }, platform.steps.map((pieces, i) => stepNode(pieces, i + 1)));

// ---------- Settings → Add to Home Screen ----------

/**
 * #settings/install: this device's steps (or the browser's own install button), and "Find your device's steps" for any
 * other. #settings/install/<id>: one device's steps.
 */
export function installSettings(page, id, ctx, params = {}) {
  const device = thisDevice();
  const back = id ? { href: "#settings/install", label: "Add to Home Screen" } : { href: "#settings/about", label: "About" };
  if (id) {
    const platform = platformById(id);
    if (!platform) {
      page.replaceChildren(ui.pageTitle("Add to Home Screen"), ui.emptyState("There are no steps for that device.", { pose: "shrug" }));
      return { title: "Add to Home Screen", back };
    }
    page.replaceChildren(...[ui.pageTitle(platform.title), installSteps(platform), platform.note ? el("p", { part: "group-note" }, platform.note) : null].filter(Boolean));
    return { title: platform.title, back };
  }
  const mine = platformById(device.id);
  const prompt = ctx.installPrompt?.();
  const top = [];
  if (device.installed) {
    top.push(ui.emptyState([icon("check"), `You're using ${t("core.appName")} as an app on this device.`], { react: "right", class: "lx-install-done" }));
  } else {
    if (prompt) {
      top.push(
        ui.button(`Install ${t("core.appName")}`, {
          variant: "go",
          block: true,
          onclick: async () => {
            prompt.prompt();
            await prompt.userChoice.catch(() => {});
          },
        }),
      );
    }
    if (mine) top.push(el("h2", { part: "group-label" }, prompt ? `Or by hand: ${mine.title[0].toLowerCase()}${mine.title.slice(1)}` : mine.title), installSteps(mine), mine.note ? el("p", { part: "group-note" }, mine.note) : null);
    else if (!prompt) top.push(el("p", { part: "group-note" }, "We couldn't tell which device and browser this is. Find yours below."));
  }
  const others = PLATFORMS.filter((p) => p.id !== mine?.id).map((p) => ui.listRow({ title: `${p.device === "computer" ? "Computer" : p.device}${p.browser ? `, ${p.browser}` : ""}`, href: `#settings/install/${p.id}` }));
  const find = el(
    "details",
    { class: "lx-install-find" },
    el("summary", { part: "list-row" }, el("span", { class: "lx-row-text" }, el("span", { class: "lx-row-title" }, "Find your device's steps")), icon("chevron")),
    el("ul", { part: "list" }, others),
  );
  // (replaceChildren would write a null as the text "null": only nodes go in.)
  page.replaceChildren(
    ui.pageTitle("Add to Home Screen", "It opens full screen, like an app, and works offline."),
    ...top.filter(Boolean),
    el("section", { class: "lx-group" }, find),
  );
  return { title: "Add to Home Screen", back };
}

/** The row Settings → About shows: the steps, or that it's installed. */
export const installAboutRow = () => {
  const device = thisDevice();
  return ui.listRow({ title: "Add to Home Screen", value: device.installed ? "Added" : undefined, href: "#settings/install" });
};

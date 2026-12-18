// Cut out of public/js/shell/settings-install.js on 18 Dec 2026 (the switch): the row the old Home showed to add the app to the Home Screen.
// It kept "Not now" under localStorage "lx.install.dismissed".

const DISMISSED = "lx.install.dismissed";

// ---------- the row on Today ----------

/**
 * The row Today shows in Keep going on a phone or tablet that hasn't added Lexicommons yet, once you've finished
 * something (web.dev's advice: after a sign of interest, never in the way), until you add it or say Not now (kept on
 * this device; Settings → About still has the steps). onDismiss is called after Not now. null when it shouldn't show.
 */
export function installRow({ finishedSomething, onDismiss }) {
  const offer = installOffer({ finishedSomething });
  return offer
    ? installRowNode({
        inApp: offer.inApp,
        onDismiss: () => {
          offer.dismiss();
          onDismiss?.();
        },
      })
    : null;
}

/** Whether to offer adding Lexicommons to the Home Screen (Home's card): { inApp, dismiss } on a phone that hasn't, once something's finished, until Not now; else null. */
export function installOffer({ finishedSomething }) {
  const device = thisDevice();
  if (!device.mobile || device.installed || !finishedSomething) return null;
  try {
    if (localStorage.getItem(DISMISSED)) return null;
  } catch {}
  return {
    inApp: device.id === "in-app",
    dismiss: () => {
      try {
        localStorage.setItem(DISMISSED, String(Date.now()));
      } catch {}
    },
  };
}

/** The row itself (also /design's demo): the way to the steps, and Not now beside it. */
export function installRowNode({ inApp = false, onDismiss, href = "#settings/install?from=today" } = {}) {
  const row = ui.listRow({
    icon: "plus-square",
    title: inApp ? `Open ${t("core.appName")} in your browser` : `Add ${t("core.appName")} to your Home Screen`,
    sub: inApp ? "Then add it to your Home Screen" : "It opens full screen, like an app",
    href,
  });
  row.classList.add("lx-install-row");
  row.append(ui.iconButton("cross", "Not now", { onclick: () => onDismiss?.() }));
  return row;
}


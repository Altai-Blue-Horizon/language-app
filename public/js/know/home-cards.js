// Home's cards, under Your progress: each one idea with one hero, its live data in it and the app's own art (docs/design-bible.md, "Home's
// cards"). The notices are doors (a border and a hard edge, as Study's). (The book card is parked with the reader, parked/reader; your AI's
// card with the AI, parked/ai.)

import { el } from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { loadPictures, pictureNode } from "../study/pictures.js";
import { t } from "../lx/i18n.js";

/** The install card's drawing: lex-art's phone in its stand, the app's own icon on its screen (in the screen's slant); a plain phone until it's here. */
function installArt() {
  const icon = () => el("img", { class: "lx-hc-phone-icon", src: "/icons/icon.svg", alt: "", width: 40, height: 40 });
  const art = el("div", { class: "lx-hc-art", "aria-hidden": "true" }, el("span", { class: "lx-hc-phone" }, el("span", { class: "lx-hc-phone-screen" }, icon())));
  loadPictures(["card-install"])
    .then((found) => found && art.replaceChildren(el("span", { class: "lx-hc-drawn" }, pictureNode("card-install"), icon())))
    .catch(() => {});
  return art;
}

/** Adding Lexicommons to the Home Screen (a phone that hasn't, once something's finished), as a door: the phone, its title and one line; the card shows how, its cross is Not now. */
export function installCard({ inApp, onDismiss }) {
  return el(
    "div",
    { part: "home-card", variant: "install" },
    el(
      "a",
      { class: "lx-hc-main", href: "#settings/install?from=today" },
      el("span", { class: "lx-hc-tile" }, installArt()),
      el(
        "span",
        { class: "lx-hc-text" },
        el("span", { class: "lx-hc-title" }, inApp ? t("home.cardOpenInYourBrowser") : t("home.cardAddToHomeScreen")),
        el("span", { class: "lx-hc-sub" }, inApp ? t("home.cardThenAddIt") : t("home.cardItOpensFullScreen")),
      ),
    ),
    el("button", { type: "button", class: "lx-hc-close", "aria-label": t("home.cardNotNow"), onclick: () => onDismiss?.() }, icon("cross")),
  );
}


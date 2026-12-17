// Settings → Language: the language you're learning, from the ones there's a pack for on this device; the language you speak and the app's own.

import * as ui from "../lx/ui.js";
import { el } from "../lx/ui.js";
import { languageName } from "../lang/index.js";
import { onContentChange, packLanguages } from "../study/content.js";
import { onPacksChange } from "../study/packs.js";
import { fromFor, learning, setLearning } from "../study/learning.js";
import { openLanguageSheet, primeLanguageChoices } from "./welcome.js";
import { canGrow, iSpeak, interfaceSetting, isShipped, onInterfaceChange, setAppLanguage, setGrow, setISpeak, speaks } from "./interface-language.js";
import { shippedLocales } from "../lx/locales.js";
import { languageLabel, t } from "../lx/i18n.js";

// A language as a row shows it: its flag, then its name.
// (i: a row's place in a long list, whose rows past its first screenful load their flags as they come near: ui.FLAG_ROWS_SHOWN.)
const flagged = (code, i = 0) => [ui.languageFlag(code, { lazy: i >= ui.FLAG_ROWS_SHOWN }), languageName(code)];

export function languageSettings(page) {
  // The languages its sheet will offer, asked for now, so the sheet opens showing only them (welcome.js).
  primeLanguageChoices();
  const named = (code) => [ui.languageFlag(code), languageLabel(code)];
  // I speak, for now: English, and what's already chosen when it's another (so the row never says what isn't so); a quiet line says more
  // are coming. App language's sheet (below) offers what has shipped, with the same line.
  const englishFirst = (title, codes, chosen, onpick) => {
    const sheet = ui.sheetLayer({ label: title });
    const list = [...new Set(["en", ...codes.filter(Boolean)])];
    sheet.lxBody.append(
      el(
        "div",
        { class: "lx-stack", "data-settings": "" },
        el("h2", { class: "lx-sheet-title" }, title),
        ui.group(
          null,
          list.map((code) => ui.radioRow({ title: named(code), name: "words-in", value: code, checked: code === chosen, onchange: () => (sheet.lxClose(), onpick(code)) })),
          t("settings.language.moreComing"),
        ),
      ),
    );
    sheet.lxOpen();
  };
  const openSpeak = () => englishFirst(t("settings.language.iSpeak"), [iSpeak()], iSpeak() ?? "en", (code) => setISpeak(code));
  // The app's words: the language you speak, or one you live in while you learn. Only a language the app is in can be picked.
  const openAppSheet = () => {
    const sheet = ui.sheetLayer({ label: t("settings.language.appSheet") });
    const { app } = interfaceSetting();
    const speak = iSpeak();
    const choices = [null, ...shippedLocales().filter((code) => code !== speak)];
    sheet.lxBody.append(
      el(
        "div",
        { class: "lx-stack" },
        el("h2", { class: "lx-sheet-title" }, t("settings.language.appSheet")),
        ui.group(
          null,
          choices.map((code) =>
            ui.radioRow({
              title: code ? named(code) : t("settings.language.sameAsISpeak"),
              sub: code ? undefined : speak ? languageLabel(speak) : undefined,
              name: "app-language",
              value: code ?? "",
              checked: (code ?? null) === app,
              onchange: () => {
                setAppLanguage(code);
                sheet.lxClose();
              },
            }),
          ),
          t("settings.language.appSheetNote"),
        ),
      ),
    );
    sheet.lxOpen();
  };
  const draw = () => {
    const codes = packLanguages();
    if (!codes.includes(learning())) codes.unshift(learning());
    const speak = iSpeak();
    const { app, grow } = interfaceSetting();
    const learnt = languageLabel(learning());
    page.replaceChildren(
      ui.pageTitle("Language"),
      ui.pickList(
        t("settings.language.learning"),
        codes.map((code, i) =>
          ui.radioRow({
            title: flagged(code, i),
            name: "learning",
            value: code,
            checked: code === learning(),
            onchange: (value) => setLearning(value, fromFor(value, speaks())),
          }),
        ),
      ),
      ui.group(null, [ui.listRow({ title: "Add a language", opens: "sheet", onclick: openLanguageSheet })]),
      // While the app is in English alone (the 6 Nov audit), I speak, App language and Grow are one quiet line; once another language has
      // shipped, they come back as rows.
      ...(shippedLocales().some((code) => code !== "en")
        ? [
          // The language you speak (the first run asked it): the app's words come in it, or in English with a plain word why.
          ui.group(
            null,
            [ui.listRow({ title: t("settings.language.iSpeak"), value: speak ? named(speak) : t("settings.language.notSet"), opens: "sheet", onclick: openSpeak })],
            // Only what would surprise: the app isn't in that language yet.
            speak && !isShipped(speak) ? t("settings.language.notReady", { language: languageLabel(speak) }) : undefined,
          ),
          // The app's words: the same as I speak, or another language to live in; and, while they follow I speak, Grow.
          ui.group(
            null,
            [
              ui.listRow({ title: t("settings.language.appLanguage"), value: app ? named(app) : t("settings.language.sameAsISpeak"), opens: "sheet", onclick: openAppSheet }),
              app
                ? null
                : canGrow()
                  ? ui.switchRow({ title: t("settings.language.grow", { language: learnt }), sub: t("settings.language.growSub", { language: learnt }), checked: grow, onchange: (on) => setGrow(on) })
                  : ui.listRow({ title: t("settings.language.grow", { language: learnt }), sub: t("settings.language.growNotReady", { language: learnt }) }),
            ].filter(Boolean),
          ),
          ]
        : [
          // A group of its own under I speak, its title as Learning's is over its list: the line under the Add a language button read as the
          // button's (the director, 12 Nov 2026).
          el(
            "section",
            { class: "lx-group", "aria-label": t("settings.language.iSpeak") },
            el("p", { class: "lx-choice-title" }, t("settings.language.iSpeak")),
            el("p", { part: "group-note" }, t("settings.language.englishOnly")),
          ),
        ]),
    );
  };
  draw();
  const stops = [onPacksChange(draw), onContentChange(draw), onInterfaceChange(draw)];
  return { title: "Language", dispose: () => stops.forEach((stop) => stop()) };
}

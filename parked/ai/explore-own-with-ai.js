// Cut from public/js/explore/own.js when the AI was parked (4 Dec 2026): Add your own pack's "With your AI" part.
// renderOwn drew it after byHand(lang) when aiConnected() (shell/layout.js). It used LEVELS and ABOUT_LIMIT from own.js.

/** Only with an AI connected: the words to ask it for a pack, on what you say and at a level you pick, with Copy. */
function withYourAi(lang) {
  const state = { level: "" };
  const about = el("input", { part: "text-field", maxlength: ABOUT_LIMIT, placeholder: t("explore.own.aboutHint"), "aria-label": t("explore.own.about") });
  const words = el("p", { class: "lx-yours-prompt-words" });
  const said = el("span", { class: "lx-small lx-muted", role: "status" });
  const promptNow = () => {
    const topic = about.value.trim();
    const values = { language: languageName(lang), level: state.level, about: topic };
    if (topic) return t(state.level ? "explore.own.promptLevel" : "explore.own.prompt", values);
    return t(state.level ? "explore.own.promptAskLevel" : "explore.own.promptAsk", values);
  };
  const draw = () => {
    words.textContent = promptNow();
    said.textContent = "";
  };
  about.addEventListener("input", draw);
  // The level as a row with its value, its choices in a sheet: seven of them don't fit a phone's width side by side at a press's size.
  const levelValue = el("span", {}, t("explore.own.anyLevel"));
  const pickLevel = () => {
    const sheet = ui.sheetLayer({ label: t("explore.own.level") });
    const options = [["", t("explore.own.anyLevel")], ...LEVELS.map((l) => [l, l])];
    sheet.lxBody.append(
      el(
        "div",
        { class: "lx-stack", "data-settings": "" },
        el("h2", { class: "lx-sheet-title" }, t("explore.own.level")),
        ui.group(
          null,
          options.map(([value, label]) =>
            ui.radioRow({ title: label, name: "own-level", value, checked: value === state.level, onchange: () => (sheet.lxClose(), (state.level = value), (levelValue.textContent = label), draw()) }),
          ),
        ),
      ),
    );
    sheet.lxOpen();
  };
  const level = ui.listRow({ title: t("explore.own.level"), value: levelValue, opens: "sheet", onclick: pickLevel });
  const copy = ui.button(t("explore.yours.copy"), {
    variant: "gray",
    size: "sm",
    icon: "copy",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(promptNow());
        said.textContent = t("explore.yours.copied");
      } catch {
        said.textContent = t("explore.yours.copyFailed");
      }
    },
  });
  draw();
  return el(
    "section",
    { class: "lx-stack lx-own-ai" },
    ui.sectionHead(t("explore.own.withAi")),
    el("p", { class: "lx-muted" }, t("explore.own.withAiSub")),
    el("label", { class: "lx-stack lx-ask-field" }, el("span", { class: "lx-choice-title" }, t("explore.own.about")), about),
    el("ul", { part: "list" }, level),
    el("div", { class: "lx-yours-prompt" }, el("p", { class: "lx-yours-prompt-label" }, t("explore.own.sendIt")), words, copy, said),
  );
}

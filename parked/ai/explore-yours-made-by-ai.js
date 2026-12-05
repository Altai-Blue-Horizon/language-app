// Cut from public/js/explore/explore.js (renderYours) when the AI was parked (4 Dec 2026). With an AI connected, Yours listed the packs
// your AI made first, under its name, each with the words to ask it to share that pack over MCP. Before the cut, renderYours had:
//
      // What's yours and not out there yet. With an AI connected (and only then: outside the AI section the app names no AI), what it made
      // comes first, under its own name, each with the words to ask it to share that pack over MCP; without one, every pack of yours is just yours.
      const shared = new Set(items.filter((i) => i.state !== "removed").map((i) => i.sourceId));
      const records = packs.yourPacks().filter((record) => !shared.has(record.id));
      const madeByAi = (record) => aiConnected() && record.by && record.by !== "you" && record.by !== "An Anki deck";
      const theirs = records.filter(madeByAi);
      const mine = records.filter((record) => !madeByAi(record));
      const names = [...new Set(theirs.map((record) => record.by))];
      const aiPart = theirs.length && mayShare()
        ? section(
            names.length === 1 ? t("explore.yours.madeBy", { name: names[0] }) : t("explore.yours.madeByYourAi"),
            // Each marked with its maker only when they come from more than one (one AI's name is the heading already).
            ...theirs.map((record) => el("div", { class: "lx-yours-ai" }, el("ul", { part: "list" }, readyRow(record, names.length > 1 ? record.by : null)), askToShare(record.pack.name, record.by))),
          )
        : null;

// and drew aiPart before readyPart; `nothing` also checked !aiPart.

/** The words to ask your AI to share one of its packs over MCP, with Copy (only drawn with an AI connected). */
function askToShare(name, by) {
  const words = t("explore.yours.prompt", { name });
  const said = el("span", { class: "lx-small lx-muted", role: "status" });
  const copy = ui.button(t("explore.yours.copy"), {
    variant: "gray",
    size: "sm",
    icon: "copy",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(words);
        said.textContent = t("explore.yours.copied");
      } catch {
        said.textContent = t("explore.yours.copyFailed");
      }
    },
  });
  return el("div", { class: "lx-yours-prompt" }, el("p", { class: "lx-yours-prompt-label" }, t("explore.yours.askYourAi", { name: by })), el("p", { class: "lx-yours-prompt-words" }, words), copy, said);
}


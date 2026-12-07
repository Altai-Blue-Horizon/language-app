// It also imported: import { getSyncStatus, onSyncStatus, sourceLabel, syncNow } from "../lx/look-sync.js";
// Cut from public/js/shell/settings.js when the AI was parked (4 Dec 2026). Its imports were:
//   import { clearPractices, listPractices } from "../practice/store.js";
//   import { aiConnected, setThirdTab, thirdTab } from "./layout.js";
//   import { forgetKeys } from "../ai/own-key.js";
//   import { askAnywhereOn, setAskAnywhere } from "../ai/ask.js";
// Sign out (account) first ran `await forgetKeys().catch(() => {});`; clearThisDevice ran clearPractices() and forgetKeys().
// Your data's export held `practices: await listPractices()`, its words named tokens, connected apps, what your AI sent and practices
// when aiConnected(). The route: section "appearance", sub "ai" → askAi(page). wiring.patch has every line as it was.

// ---- Layout (layoutPage), after choice("reader"): ----
      // A choice only once an AI is connected: with none, What you know has the tab (layout.js).
      ...(aiConnected()
        ? [
            ui.switchRow({
              title: "AI in the tab bar",
              sub: "Otherwise it's a row on Home",
              checked: thirdTab() === "ai",
              onchange: (on) => setThirdTab(on ? "ai" : "none"),
            }),
            ui.switchRow({
              icon: "chat",
              title: "Ask from anywhere",
              sub: "A … beside an answer, a word or an idea, to ask your AI about it",
              checked: askAnywhereOn(),
              onchange: (on) => setAskAnywhere(on),
            }),
          ]
        : []),

// ---- Your data (data), its first rows: ----
  const practicesRow = twoStepRow({
    title: "Delete practices with your AI on this device",
    confirm: "Press again to delete them",
    action: async () => {
      await clearPractices();
      msg.say("Practices on this device deleted", "right");
    },
  });
  practicesRow.hidden = true;
  listPractices()
    .then((list) => (practicesRow.hidden = !list.length))
    .catch(() => {});

// ---- Settings → Appearance → Ask your AI (#settings/appearance/ai): ----
const ask = () => [
  "Make my Lexicommons look like Delft pottery: white, cobalt blue, and a tile pattern behind everything.",
  `Give the study cards rounder corners, and use a serif for the ${learningName()} sentence.`,
  `Make moved words stand out more on the ${learningName()}-order line, without relying on color.`,
  "Use this photo as my background and pick colors that go with it.",
];

function askAi(page) {
  const state = el("ul", { part: "list" });
  const renderState = async () => {
    const sync = getSyncStatus();
    let look = null;
    try {
      look = sync.ok ? await api("/api/look") : null;
    } catch {}
    state.replaceChildren(
      ui.listRow({
        icon: sync.ok ? "check" : "cross",
        title: sync.ok ? "This device is in step" : "Not in step right now",
        sub: sync.ok
          ? look?.rev
            ? `Revision ${look.rev}, last changed by ${look.source === "device" ? "a device" : sourceLabel(look.source)}, ${when(look.updatedAt)}`
            : "No changes yet: your look is the theme as it comes"
          : `${sync.error ?? "No connection"}. It tries again every few seconds.`,
      }),
    );
  };
  renderState();
  const stop = onSyncStatus(() => renderState());
  syncNow();
  const prompt = (text) => el("li", { class: "lx-row-item" }, el("div", { part: "list-row" }, el("span", { class: "lx-row-text" }, el("span", { class: "lx-row-title" }, text)), copyButton(() => text)));
  page.replaceChildren(
    ui.pageTitle("Ask your AI", "Your connected AI can read your look and change it: colors, fonts, shapes, CSS and images. Changes show up here within seconds, with Undo."),
    labelled("Things to ask", el("ul", { part: "list" }, ask().map(prompt))),
    labelled(
      "In Claude Code",
      el("div", { class: "lx-inline-form" }, el("code", { class: "lx-code" }, "/mcp__lexicommons__restyle"), copyButton(() => "/mcp__lexicommons__restyle")),
      el("p", { part: "group-note" }, "The restyle prompt: it asks for what you want, then reads how theming works and your current look before changing it. Any app connected to Lexicommons can do the same from a plain request."),
    ),
    labelled("Your look on your account", state, el("p", { part: "group-note" }, "Your themes, and which one is in use, are kept with your account so your AI can see them and every device you use follows. Ask for a new look and your AI makes it a new theme, so the ones you have stay as they are. Text size, density and animations stay on each device.")),
    ui.group(null, [ui.listRow({ icon: "plug", title: "Connect your AI", sub: "Claude, Codex, or any app that speaks MCP", href: "#ai/connect" })]),
  );
  return { title: "Ask your AI", back: toEdit, dispose: stop };
}


// ---- Added on 6 Dec 2026 (missed when the AI was parked): Settings' main list, between Sync across devices and Your data: ----
// ui.listRow({ symbol: "ai-q", icon: "plug", title: "AI", href: "#ai" }),

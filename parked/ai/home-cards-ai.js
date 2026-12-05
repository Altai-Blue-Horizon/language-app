// Cut from public/js/know/home-cards.js (4 Dec 2026). It used: import * as ui from "../lx/ui.js"; import { el } from "../lx/ui.js";
// import * as motion from "../lx/motion.js"; import { icon } from "../lx/icons.js"; import { loadPictures, pictureNode } from "../study/pictures.js";
// import { t } from "../lx/i18n.js". The file's header described the book card and your AI's card; wiring.patch has it as it was.


/**
 * Your AI, and the last thing you said to each other: the exchange drawn in hard light on a sun tile, its line in the language lit with what it
 * means under it, your answer in ink, and Tinta on the floor beside your answer. When your AI had the last word, your bubble is the empty place
 * an answer goes ("Your turn"). Only with an AI connected (outside the AI section the app never offers one). exchange: lastExchange()'s or null;
 * client: what it's called; lang: the language's code; language: its name. Tinta holds `beside` and reads the line once it's seen (aiCardReads);
 * a tap on him is a poke, his alone (the card doesn't open).
 */
export function aiCard({ exchange, client, lang, language }) {
  const name = client || t("home.yourAi");
  const tinta = ui.character({ state: "beside", size: 48, hidden: true, pokeable: true });
  tinta.classList.add("lx-hc-perch");
  const ai = exchange
    ? el("span", { class: "lx-hc-bubble", "data-who": "ai" }, el("span", { class: "lx-hc-words", lang, "data-ai-line": "" }, exchange.ai.text), exchange.ai.means ? el("span", { class: "lx-hc-means" }, exchange.ai.means) : null)
    : el("span", { class: "lx-hc-bubble", "data-who": "ai" }, el("span", { class: "lx-hc-words" }, t("home.cardTalkWith", { client: name, language })));
  const you = exchange?.you
    ? el("span", { class: "lx-hc-bubble", "data-who": "you" }, el("span", { class: "lx-hc-words", lang }, exchange.you))
    : exchange
      ? el("span", { class: "lx-hc-bubble", "data-who": "turn" }, t("home.cardYourTurn"))
      : null;
  return el(
    "a",
    { part: "home-card", variant: "ai", href: "#ai", "data-line": exchange?.ai.text, "data-ask": exchange && !exchange.you ? "" : undefined },
    el("span", { class: "lx-hc-scene" }, ai, el("span", { class: "lx-hc-floor" }, tinta, you)),
    el(
      "span",
      { class: "lx-hc-text" },
      el("span", { class: "lx-hc-title" }, exchange ? t("home.cardPickUpTheConversation") : t("home.cardHaveAConversation")),
      el("span", { class: "lx-hc-sub" }, t("home.cardWithClient", { client: name })),
    ),
  );
}

/** The last exchange of a practice: its last line from your AI in the language (and what it means), and what you said after it (null when it had the last word). */
export function lastExchange(practice) {
  const turns = practice?.turns ?? [];
  const said = (turn) => turn?.who === "you" && turn.type === "said" && typeof turn.text === "string" && turn.text.trim();
  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i];
    const line = turn?.who === "ai" && turn.type === "reply" && Array.isArray(turn.say) ? turn.say.findLast((one) => typeof one?.nl === "string" && one.nl.trim()) : null;
    if (!line) continue;
    const you = turns.slice(i + 1).find(said);
    return { ai: { text: line.nl, means: typeof line.en === "string" ? line.en : null }, you: you?.text ?? null };
  }
  return null;
}

// The lines Tinta has read on this page's life: each once, as Today's throw is.
const read = new Set();

/**
 * Tinta reads your AI's line once the AI card is on the screen, clear of the tab bar (lex-character's read act from `beside`, back to it exactly):
 * a curious look and a nod toward the line when it waits on your answer, else a happy blink. Never with animations off; a press ends it. Returns stop().
 */
export function aiCardReads(card) {
  const tinta = card?.querySelector(".lx-hc-perch");
  const line = card?.querySelector("[data-ai-line][lang]");
  const key = card?.dataset.line;
  if (!tinta || !line || !key || read.has(key) || !motion.motionOn()) return () => {};
  const bar = document.querySelector('[data-part="tab-bar"]')?.getBoundingClientRect();
  const under = bar && bar.top > innerHeight / 2 ? Math.round(innerHeight - bar.top) : 0;
  let watching = null;
  const stop = () => {
    watching?.disconnect();
    watching = null;
  };
  watching = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      stop();
      if (!line.isConnected || read.has(key) || !motion.motionOn()) return;
      read.add(key);
      const style = getComputedStyle(line);
      const options = { ask: card.dataset.ask !== undefined, rtl: style.direction === "rtl", lineHeight: parseFloat(style.lineHeight) || 21.6 };
      import("../character/rig/inkdrop/read-line.js")
        .then(({ readLine }) => line.isConnected && ui.performCharacter(tinta, (o) => readLine({ ...o, ...options }), [line]))
        .catch(() => {});
    },
    { threshold: 0.75, rootMargin: `0px 0px ${-under}px 0px` },
  );
  watching.observe(card);
  return stop;
}


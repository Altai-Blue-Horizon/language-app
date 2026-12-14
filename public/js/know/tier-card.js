// The tier card and the ladder (strategy, Practice and timing: "explained to learners with one short card at their first Practice ...
// tapping any badge opens the ladder of all 8 with their time spans"; canvas "First Practice · the tier card", Rafael 14 Dec 2026).
//   tierCardSeen(lang)       whether the learner has had the card: a row in the evidence ("intro:tiers", outcome met), so it syncs and is
//                            shown once per account, never stored beside the evidence as the truth
//   maybeTierCard(counts)    on the Practice tab: the card, once, when the learner's first word has a tier
//   openTierLadder(counts)   the ladder: the 8 tiers, how long each means you'd remember, and how many of your words are in each (from the
//                            card's "See all 8 tiers"; a tap on any badge opening it comes with the Practice and Me redesign)

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { t } from "../lx/i18n.js";
import { tierBadge, tierName } from "../lx/tier-badge.js";
import { learning } from "../study/learning.js";
import { record, unitEvidence } from "../study/progress.js";

export const TIER_CARD = "intro:tiers";

/** Each tier's time span as the ladder says it (strategy, tier boundaries: TIER_DAYS 1, 3, 7, 21, 56, 182, 365). */
export const TIER_SPANS = [null, () => t("home.tiers.span1"), () => t("home.tiers.span2"), () => t("home.tiers.span3"), () => t("home.tiers.span4"), () => t("home.tiers.span5"), () => t("home.tiers.span6"), () => t("home.tiers.span7"), () => t("home.tiers.span8")];

export const tierCardSeen = (lang = learning()) => unitEvidence(TIER_CARD, lang).length > 0;

function markSeen(lang = learning()) {
  if (!tierCardSeen(lang)) record([{ concept: TIER_CARD, outcome: "met", test: "self", skill: "read", activity: "tier-card", lang }]);
}

/** The ladder: tiers 8 down to 1, each with its badge, name, time span and how many of your words are in it. */
export function openTierLadder(counts = []) {
  const layer = ui.sheetLayer({ label: t("home.tiers.ladderTitle") });
  const rows = [8, 7, 6, 5, 4, 3, 2, 1].map((n) =>
    el(
      "li",
      { class: "lx-ladder-row" },
      tierBadge(n, { size: 44 }),
      el("span", { class: "lx-ladder-text" }, el("strong", {}, tierName(n)), el("span", {}, TIER_SPANS[n]())),
      el("span", { class: "lx-ladder-count" }, t("home.tiers.words", { count: counts[n - 1] ?? 0 })),
    ),
  );
  layer.lxBody.append(el("div", { class: "lx-ladder" }, el("h2", {}, t("home.tiers.ladderTitle")), el("p", { class: "lx-ladder-lead" }, t("home.tiers.ladderLead")), el("ol", {}, ...rows)));
  layer.lxOpen();
  return layer;
}

/** The card, once: the badges climbing, what moves a word, Got it and See all 8 tiers. Marked seen whichever way it's closed. */
export function openTierCard(counts = [], lang = learning()) {
  const layer = ui.sheetLayer({ label: t("home.tiers.cardTitle"), onClose: () => markSeen(lang) });
  const climb = el("div", { class: "lx-tiercard-climb", "aria-hidden": "true" }, ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => el("span", { "data-step": String(n) }, tierBadge(n, { size: 34 }))), el("span", { class: "lx-tiercard-today" }, t("home.tiers.today")), el("span", { class: "lx-tiercard-year" }, t("home.tiers.inAYear")));
  const rule = (name, text) => el("li", {}, el("span", { class: "lx-tiercard-icon" }, icon(name)), el("span", {}, text));
  const close = () => {
    markSeen(lang);
    layer.lxClose();
  };
  layer.lxBody.append(
    el(
      "div",
      { class: "lx-tiercard" },
      el("h2", {}, t("home.tiers.cardTitle")),
      el("p", {}, t("home.tiers.cardLead")),
      climb,
      el("ul", { class: "lx-tiercard-rules" }, rule("check", t("home.tiers.ruleRight")), rule("pencil", t("home.tiers.ruleType")), rule("refresh", t("home.tiers.ruleSlip"))),
      ui.button(t("home.tiers.gotIt"), { variant: "white", size: "lg", block: true, onclick: close }),
      ui.button(t("home.tiers.seeAll"), { variant: "fade", size: "lg", block: true, onclick: () => (markSeen(lang), layer.lxClose({ animate: false }), openTierLadder(counts)) }),
    ),
  );
  layer.lxOpen();
  return layer;
}

/** On the Practice tab: the card once, as soon as one of the learner's words has a tier. */
let cardUp = null;
export function maybeTierCard(counts, lang = learning()) {
  if (cardUp?.isConnected || !counts.some(Boolean) || tierCardSeen(lang)) return null;
  cardUp = openTierCard(counts, lang);
  return cardUp;
}

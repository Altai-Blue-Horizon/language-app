// The hub's ten tier badges, as in the approved mockups (canvas "Blue Horizon app – Vocabulary hub and map", 15 Dec 2026): tiers 1–4 coins
// (bronze, silver, gold, platinum), 5–10 gems (blue, green, red, purple, amber, ice), each with its number on it, so a tier is never told by
// colour alone; a dashed ring for a word or set not started. The final names and look come with the badge design (strategy, Ten tiers).

import { t } from "../lx/i18n.js";

const SVG = "http://www.w3.org/2000/svg";
const COIN = 'circle cx="24" cy="24" r="20"';
const GEM = 'path d="M24 3 L43 17 L36 43 L12 43 L5 17 Z" stroke-linejoin="round"';
// [shape, fill, line, number's ink]
export const BADGES = [
  null,
  [COIN, "#B5713A", "#6E4120", "#FFFFFF"],
  [COIN, "#BCC4CE", "#56606C", "#1C2431"],
  [COIN, "#D9B45B", "#7A5A17", "#1C2431"],
  [COIN, "#DCE3EA", "#6B7785", "#1C2431"],
  [GEM, "#3A63B8", "#1F3C7A", "#FFFFFF"],
  [GEM, "#2E8B62", "#17573C", "#FFFFFF"],
  [GEM, "#B23A55", "#6E1F32", "#FFFFFF"],
  [GEM, "#7D55B5", "#4A2F73", "#FFFFFF"],
  [GEM, "#E0A43A", "#8A5E14", "#1C2431"],
  [GEM, "#9FD8E8", "#2B6C80", "#1C2431"],
];

/** A tier's badge (0: not started), `size` px, labelled for a screen reader. */
export function hubBadge(tier, { size = 26 } = {}) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("role", "img");
  svg.setAttribute("class", "lx-hub-badge");
  svg.setAttribute("aria-label", tier ? t("study.vocab.tier", { tier }) : t("study.vocab.notStarted"));
  const look = BADGES[tier];
  // Fixed strings in this file, never input; the number is an integer.
  svg.innerHTML = look
    ? `<${look[0]} fill="${look[1]}" stroke="${look[2]}" stroke-width="2"/><text x="24" y="${look[0] === GEM ? 30 : 29.5}" text-anchor="middle" font-size="${tier > 9 ? 13 : 15}" font-weight="800" fill="${look[3]}" font-family="Onest, sans-serif">${Number(tier) | 0}</text>`
    : '<circle cx="24" cy="24" r="19" fill="none" stroke="#CFDDEB" stroke-width="3" stroke-dasharray="5 4"/>';
  return svg;
}

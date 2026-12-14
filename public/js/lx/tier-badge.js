// A tier's badge (strategy: the 8 tiers, for items and units alike): coins for the metals, cut stones for the gems (lx/tier-art.js), each
// with its own shape and number and its name beside it, so a tier is never told by colour alone. Tier 0 (nothing practised yet) is a dashed
// ring and "Not started".

import { el } from "./ui.js";
import { t } from "./i18n.js";
import { tierArt } from "./tier-art.js";

const NS = "http://www.w3.org/2000/svg";
const NAMES = [() => t("core.tier0"), () => t("core.tier1"), () => t("core.tier2"), () => t("core.tier3"), () => t("core.tier4"), () => t("core.tier5"), () => t("core.tier6"), () => t("core.tier7"), () => t("core.tier8")];

/** A tier's name ("Bronze" … "Diamond"; "Not started" for 0). */
export const tierName = (tier) => NAMES[Math.max(0, Math.min(8, tier))]();

/** The badge: { size } in px; named: the tier's name beside it. Drawn from lx/tier-art.js (coins and gems, Rafael 14 Dec 2026). */
export function tierBadge(tier, { size = 28, named = false } = {}) {
  const n = Math.max(0, Math.min(8, tier));
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "lx-tier-art");
  for (const [tag, { text, ...attrs }] of tierArt(n)) {
    const part = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) part.setAttribute(key, value);
    if (text !== undefined) part.textContent = text;
    svg.append(part);
  }
  return el("span", { class: "lx-tier-badge", "data-tier": String(n), role: "img", "aria-label": t("core.tierLabel", { n, name: tierName(n) }) }, svg, named ? el("span", { class: "lx-tier-name" }, tierName(n)) : null);
}

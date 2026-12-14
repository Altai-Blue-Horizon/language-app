// A tier's badge (strategy: the 8 tiers, for items and units alike): a shape with one more side for each tier, its number in the middle
// and its name beside it, so a tier is never told by colour alone. Tier 0 (nothing practised yet) is an empty ring and "Not started".

import { el } from "./ui.js";
import { t } from "./i18n.js";

const NS = "http://www.w3.org/2000/svg";
const NAMES = [() => t("core.tier0"), () => t("core.tier1"), () => t("core.tier2"), () => t("core.tier3"), () => t("core.tier4"), () => t("core.tier5"), () => t("core.tier6"), () => t("core.tier7"), () => t("core.tier8")];

/** A tier's name ("Bronze" … "Diamond"; "Not started" for 0). */
export const tierName = (tier) => NAMES[Math.max(0, Math.min(8, tier))]();

/** The badge: { size } in px; named: the tier's name beside it. */
export function tierBadge(tier, { size = 28, named = false } = {}) {
  const n = Math.max(0, Math.min(8, tier));
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 48 48");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  const shape = document.createElementNS(NS, n ? "polygon" : "circle");
  if (n) {
    const k = n + 2;
    const pts = Array.from({ length: k }, (_, j) => `${(24 + 20 * Math.cos(-Math.PI / 2 + (j * 2 * Math.PI) / k)).toFixed(1)},${(25 + 20 * Math.sin(-Math.PI / 2 + (j * 2 * Math.PI) / k)).toFixed(1)}`);
    shape.setAttribute("points", pts.join(" "));
  } else {
    shape.setAttribute("cx", "24");
    shape.setAttribute("cy", "24");
    shape.setAttribute("r", "19");
  }
  shape.setAttribute("class", "lx-tier-shape");
  svg.append(shape);
  if (n) {
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", "24");
    label.setAttribute("y", "30");
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "lx-tier-number");
    label.textContent = String(n);
    svg.append(label);
  }
  return el("span", { class: "lx-tier-badge", "data-tier": String(n), role: "img", "aria-label": t("core.tierLabel", { n, name: tierName(n) }) }, svg, named ? el("span", { class: "lx-tier-name" }, tierName(n)) : null);
}

// How each tier's badge is drawn (Rafael, 14 Dec 2026: look B, canvas row "14 Dec · tiers that look like treasure"): the metals are coins
// (Bronze plain, Silver beaded, Gold sunburst, Platinum hexagonal), the gems cut stones (Sapphire oval, Emerald emerald-cut, Ruby
// trillion, Diamond brilliant with sparkles). Flat facets in three shades of the tier's own colours, no gradients; every badge has its own
// shape and its number, so a tier is never told by colour alone. Pure: tierArt(n) is a list of [tag, attributes] for a 48 × 48 SVG, which
// lx/tier-badge.js draws and scripts/test-tier-art.mjs checks.

/** Each tier's colours: base, dark (edge and number), light (inner face). */
export const TIER_COLOURS = [
  null,
  { base: "#B5713A", dark: "#6E4120", light: "#E0A570" },
  { base: "#BCC4CE", dark: "#56606C", light: "#F3F6F9" },
  { base: "#E9B10C", dark: "#7F5600", light: "#FFE48A" },
  { base: "#9FC3D0", dark: "#36606E", light: "#E8F7FB" },
  { base: "#1F5FD1", dark: "#0B2D73", light: "#8DB4F7" },
  { base: "#13A06A", dark: "#064F33", light: "#7FE6BA" },
  { base: "#D1203F", dark: "#6E0A1D", light: "#FF93A6" },
  { base: "#BFEAFA", dark: "#21789A", light: "#FFFFFF" },
];
const SPARKLE = "#E9B10C";

const r1 = (x) => String(Math.round(x * 10) / 10);
/** Points of a regular polygon (or a star, with `inner`): n corners at radius r around (cx, cy), the first at `rot` degrees. */
export function polygon(n, r, { cx = 24, cy = 24, rot = -90, inner = null } = {}) {
  const count = inner ? n * 2 : n;
  const points = [];
  for (let i = 0; i < count; i++) {
    const a = ((rot + (360 * i) / count) * Math.PI) / 180;
    const radius = inner && i % 2 ? inner : r;
    points.push(`${r1(cx + radius * Math.cos(a))} ${r1(cy + radius * Math.sin(a))}`);
  }
  return points.join(" ");
}
const sparkle = (cx, cy, r) => {
  const s = r * 0.38;
  return ["path", { d: `M${r1(cx)} ${r1(cy - r)}L${r1(cx + s)} ${r1(cy - s)}L${r1(cx + r)} ${r1(cy)}L${r1(cx + s)} ${r1(cy + s)}L${r1(cx)} ${r1(cy + r)}L${r1(cx - s)} ${r1(cy + s)}L${r1(cx - r)} ${r1(cy)}L${r1(cx - s)} ${r1(cy - s)}Z`, fill: SPARKLE, class: "lx-tier-sparkle" }];
};
const shine = (d) => ["path", { d, fill: "none", stroke: "#FFFFFF", "stroke-width": "2.6", "stroke-linecap": "round", opacity: ".75" }];
const number = (n, dark) => ["text", { x: "24", y: "29.5", "text-anchor": "middle", "font-size": "15", "font-weight": "800", fill: dark, class: "lx-tier-number", text: String(n) }];
const tag = (n, dark) => [
  ["circle", { cx: "37", cy: "38", r: "8", fill: "#FFFFFF", stroke: dark, "stroke-width": "1.6" }],
  ["text", { x: "37", y: "41.6", "text-anchor": "middle", "font-size": "10", "font-weight": "800", fill: dark, class: "lx-tier-number", text: String(n) }],
];
const cut = (x0, y0, x1, y1, c) => `${x0 + c} ${y0} ${x1 - c} ${y0} ${x1} ${y0 + c} ${x1} ${y1 - c} ${x1 - c} ${y1} ${x0 + c} ${y1} ${x0} ${y1 - c} ${x0} ${y0 + c}`;

/** The badge of tier n (0–8) as [tag, attributes] parts; tier 0 (nothing practised yet) is a dashed ring. */
export function tierArt(n) {
  if (!(n >= 1 && n <= 8)) return [["circle", { cx: "24", cy: "24", r: "19", fill: "none", class: "lx-tier-empty" }]];
  const { base, dark, light } = TIER_COLOURS[n];
  const edge = { stroke: dark, "stroke-width": "2", "stroke-linejoin": "round" };
  switch (n) {
    case 1:
      return [["circle", { cx: "24", cy: "24", r: "20", fill: base, ...edge }], ["circle", { cx: "24", cy: "24", r: "14.5", fill: "none", stroke: dark, "stroke-width": "1.2", opacity: ".55" }], shine("M13 19 A12 12 0 0 1 21 11.6"), number(n, dark)];
    case 2: {
      const beads = Array.from({ length: 16 }, (_, i) => ["circle", { cx: r1(24 + 17 * Math.cos((i * 22.5 * Math.PI) / 180)), cy: r1(24 + 17 * Math.sin((i * 22.5 * Math.PI) / 180)), r: "1.3", fill: light }]);
      return [["circle", { cx: "24", cy: "24", r: "20", fill: base, ...edge }], ...beads, ["circle", { cx: "24", cy: "24", r: "13.5", fill: light, stroke: dark, "stroke-width": "1.2", opacity: ".9" }], shine("M14 20 A11 11 0 0 1 20.5 13.6"), number(n, dark)];
    }
    case 3:
      return [["polygon", { points: polygon(14, 21, { inner: 18.5 }), fill: base, ...edge, "stroke-width": "1.8" }], ["circle", { cx: "24", cy: "24", r: "13", fill: light, stroke: dark, "stroke-width": "1.2" }], shine("M14.5 19.5 A10.5 10.5 0 0 1 20.5 14"), number(n, dark)];
    case 4:
      return [["polygon", { points: polygon(6, 21, { rot: 0 }), fill: base, ...edge }], ["polygon", { points: polygon(6, 15.5, { rot: 0 }), fill: light, stroke: dark, "stroke-width": "1.2", "stroke-linejoin": "round" }], shine("M13 20 L18 13"), number(n, dark)];
    case 5: {
      const facets = [0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
        const a = (d * Math.PI) / 180;
        return ["line", { x1: r1(24 + 8.5 * Math.cos(a)), y1: r1(22 + 11 * Math.sin(a)), x2: r1(24 + 16 * Math.cos(a)), y2: r1(23 + 20 * Math.sin(a)), stroke: light, "stroke-width": "1", opacity: ".7" }];
      });
      return [
        ["ellipse", { cx: "24", cy: "23", rx: "16", ry: "20", fill: base, ...edge }],
        ["path", { d: "M24 3 A16 20 0 0 1 40 23 L24 23 Z", fill: light, opacity: ".45" }],
        ["path", { d: "M24 43 A16 20 0 0 1 8 23 L24 23 Z", fill: dark, opacity: ".35" }],
        ["ellipse", { cx: "24", cy: "22", rx: "8.5", ry: "11", fill: base, stroke: light, "stroke-width": "1.2" }],
        ...facets,
        shine("M18 13 L21 10"),
        ...tag(n, dark),
      ];
    }
    case 6:
      return [
        ["polygon", { points: cut(9, 4, 39, 44, 8), fill: base, ...edge }],
        ["polygon", { points: cut(14, 9, 34, 39, 5.5), fill: light, opacity: ".5" }],
        ["polygon", { points: cut(18, 13, 30, 35, 3.5), fill: base, stroke: light, "stroke-width": "1" }],
        ["path", { d: "M9 12 L18 16.5 M39 12 L30 16.5 M9 36 L18 31.5 M39 36 L30 31.5", stroke: dark, "stroke-width": "1", opacity: ".5" }],
        shine("M20 16 L20 22"),
        ...tag(n, dark),
      ];
    case 7:
      return [
        ["path", { d: "M24 4 Q28 4 30 8 L43 34 Q45 39 40 40 L8 40 Q3 39 5 34 L18 8 Q20 4 24 4 Z", fill: base, ...edge }],
        ["path", { d: "M24 14 L34 33 L14 33 Z", fill: light, opacity: ".55" }],
        ["path", { d: "M24 4 L24 14 M43 36 L34 33 M5 36 L14 33", stroke: dark, "stroke-width": "1", opacity: ".5" }],
        ["path", { d: "M24 40 L34 33 L14 33 Z", fill: dark, opacity: ".25" }],
        shine("M20 13 L17.5 18"),
        ...tag(n, dark),
      ];
    default:
      return [
        ["path", { d: "M9 13 L16 6 L32 6 L39 13 L24 43 Z", fill: base, ...edge }],
        ["path", { d: "M9 13 L39 13", stroke: dark, "stroke-width": "1.4" }],
        ["path", { d: "M16 6 L20 13 L24 6 L28 13 L32 6", fill: "#FFFFFF", stroke: dark, "stroke-width": "1", "stroke-linejoin": "round" }],
        ["path", { d: "M20 13 L24 43 L28 13 M9 13 L24 43 M39 13 L24 43", stroke: dark, "stroke-width": "1", opacity: ".5", fill: "none" }],
        ["path", { d: "M9 13 L20 13 L24 43 Z", fill: "#FFFFFF", opacity: ".55" }],
        sparkle(42, 7, 4.5),
        sparkle(6, 24, 3.4),
        sparkle(42, 26, 2.8),
        ...tag(n, dark),
      ];
  }
}

/** The outline that makes a tier's shape its own (its first part), for telling the 8 apart without colour. */
export const outlineOf = (n) => {
  const [tagName, attrs] = tierArt(n)[0];
  return `${tagName}:${attrs.points ?? attrs.d ?? `${attrs.r ?? ""}/${attrs.rx ?? ""}`}`;
};

// The tier badges (lx/tier-art.js; Rafael, 14 Dec 2026, look B): 8 badges, each with its own shape when every colour is taken away (a tier
// is never told by colour alone), each showing its number, each in its own colours; tier 0 a dashed ring; nothing outside the 48 × 48 box.
//   node scripts/test-tier-art.mjs   (exit 0 = pass)
//   PLANT=same      every tier drawn as Bronze's coin with its own colours (must fail)
//   PLANT=nonumber  the gems drawn without their number (must fail)
import * as art from "../public/js/lx/tier-art.js";

const plant = process.env.PLANT;
const tierArt = (n) => {
  if (plant === "same" && n >= 1) {
    const { base, dark } = art.TIER_COLOURS[n];
    return art.tierArt(1).map(([tag, attrs]) => [tag, { ...attrs, ...(attrs.fill && attrs.fill !== "none" ? { fill: base } : {}), ...(attrs.stroke ? { stroke: dark } : {}) }]);
  }
  if (plant === "nonumber" && n >= 5) return art.tierArt(n).filter(([, attrs]) => attrs.text === undefined);
  return art.tierArt(n);
};

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const COLOUR = new Set(["fill", "stroke", "opacity", "class"]);
const shapeOf = (n) => JSON.stringify(tierArt(n).map(([tag, attrs]) => [tag, Object.fromEntries(Object.entries(attrs).filter(([key]) => !COLOUR.has(key)))]));
const shapes = new Map();
for (let n = 1; n <= 8; n++) shapes.set(shapeOf(n), [...(shapes.get(shapeOf(n)) ?? []), n]);
check("8 badges, 8 different shapes with the colours taken away", shapes.size === 8, JSON.stringify([...shapes.values()]));

const numbers = Array.from({ length: 8 }, (_, i) => tierArt(i + 1).filter(([tag, attrs]) => tag === "text").map(([, attrs]) => attrs.text));
check("each badge shows its own number, once", numbers.every((list, i) => list.length === 1 && list[0] === String(i + 1)), JSON.stringify(numbers));

const colours = new Set(Array.from({ length: 8 }, (_, i) => art.TIER_COLOURS[i + 1].base));
check("each tier has its own colour", colours.size === 8);
const empty = art.tierArt(0);
check("tier 0 is an empty ring (dashed in CSS)", empty.length === 1 && empty[0][1].class === "lx-tier-empty" && empty[0][1].fill === "none");

// Every coordinate the parts name stays inside the badge's 48 × 48 box.
const coords = (attrs) => Object.entries(attrs).filter(([key]) => ["x", "y", "cx", "cy", "x1", "y1", "x2", "y2"].includes(key)).map(([, v]) => Number(v))
  .concat(String(attrs.points ?? "").split(/\s+/).filter(Boolean).map(Number))
  .concat([...String(attrs.d ?? "").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0])));
const outside = [];
for (let n = 1; n <= 8; n++) for (const [tag, attrs] of tierArt(n)) for (const v of coords(attrs)) if (v < 0 || v > 48) outside.push(`${n}:${tag}:${v}`);
check("nothing outside the 48 × 48 box", !outside.length, outside.slice(0, 5).join(" "));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

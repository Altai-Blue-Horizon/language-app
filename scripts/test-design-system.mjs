// The app in Altai Blue Horizon's design system (Rafael, 13 Dec 2026): Blue Horizon and Altai night wear its colors (altai-sky, high-sky,
// glacier, ger-white, mountain-shadow, the landscape band's sky, glacier, steppe and sand), its type (Literata headings from a file of our own,
// Onest text) and its shapes (no lifted edge, the smaller corners, white cards by day, the band under a page's title). Every other theme keeps
// the app's own: none of these tokens. And the CSS lets a theme do it: every lifted edge and press goes through --lift, cards and answers take
// --face, the header draws --band.
//   node scripts/test-design-system.mjs   (exit 0 = pass)   PLANT=lift, face, gold-text or round runs it on a planted mistake (each must fail).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const P = await import("../public/js/lx/theme-presets.js");
const PLANT = process.env.PLANT ?? "";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

// The design system's own colors (its tokens.json), lower case.
const DS = { sky: "#2a71af", high: "#234985", glacier: "#cfddeb", ger: "#f5f2ec", white: "#ffffff", shadow: "#1c2431", sand: "#ceba9a", steppe: "#5e7050", gold: "#bc935c" };
const BAND = [DS.sky, DS.glacier, DS.steppe, DS.sand];

// ---------- the planted mistakes ----------
const plantCss = (css) => {
  if (PLANT === "lift") return css.replace(/0 calc\(3px \* var\(--lift, 1\)\) 0/, "0 3px 0");
  if (PLANT === "face") return css.replaceAll("background: var(--face, none)", "background: none");
  return css;
};
const palette = (id) => {
  const p = { ...P.readyPalette(id) };
  if (PLANT === "gold-text" && id === "abh") p.accent2 = DS.gold;
  if (PLANT === "round" && id === "abh") delete p.shape;
  return p;
};
const tokensOf = (id) => (PLANT === "gold-text" || PLANT === "round" ? P.themeTokens(palette(id)) : P.readyTokens(id));

// ---------- the NGO's two themes ----------
const day = palette("abh"), night = palette("abh-night");
check("Blue Horizon is the design system's day: ger-white ground, mountain-shadow ink, altai-sky way forward", day.canvas === DS.ger && day.ink === DS.shadow && day.accent === DS.sky, JSON.stringify(day));
check("eagle gold is never text on Blue Horizon's light ground (the design system's rule): its second color is high-sky", day.accent2 === DS.high, day.accent2);
check("Altai night is the design system's dark: mountain-shadow ground, ger-white ink, eagle gold for the tab you're on", night.canvas === DS.shadow && night.ink === DS.ger && night.accent2 === DS.gold, JSON.stringify(night));

const D = tokensOf("abh"), N = tokensOf("abh-night");
for (const [name, t] of [["Blue Horizon", D], ["Altai night", N]]) {
  check(`${name}: Literata headings, Onest text`, t["--type-head"]?.startsWith('"Literata"') && t["--type-ui"]?.startsWith('"Onest"'), `${t["--type-head"]} / ${t["--type-ui"]}`);
  check(`${name}: flat, with the design system's corners (8 for buttons and answers, 16 for big cards)`, t["--lift"] === "0" && t["--radius-16"] === "8px" && t["--radius-12"] === "8px" && t["--radius-24"] === "16px", `${t["--lift"]} ${t["--radius-16"]} ${t["--radius-24"]}`);
  const strips = [...(t["--band"] ?? "").matchAll(/#[0-9a-f]{6}/g)].map((m) => m[0]);
  check(`${name}: the landscape band under a page's title, sky, glacier, steppe and sand`, JSON.stringify(strips) === JSON.stringify(BAND) && t["--band-height"] === `${BAND.length * P.BAND_STRIP}px` && parseInt(t["--band-room"]) > parseInt(t["--band-height"]), t["--band"]);
}
check("Blue Horizon: white cards and answers on ger-white, glacier lines", D["--face"] === DS.white && D["--line"] === DS.glacier, `${D["--face"]} ${D["--line"]}`);
check("Blue Horizon: a page's title in high-sky", D["--title-ink"] === DS.high, D["--title-ink"]);
check("Blue Horizon's way forward is altai sky itself, with white words", D["--go"] === DS.sky && D["--on-go"] === "#ffffff", `${D["--go"]} ${D["--on-go"]}`);

// ---------- every other theme keeps the app's own shapes and type ----------
const OWN = ["--lift", "--face", "--band", "--band-height", "--band-room", "--title-ink"];
const ids = P.READY_THEMES.map((t) => t.id).filter((id) => !id.startsWith("abh"));
const changed = ids.filter((id) => OWN.some((n) => n in (P.readyTokens(id) ?? {})));
check(`the other ${ids.length} ready-made themes keep the app's own shapes: none of ${OWN.join(", ")}`, ids.length > 100 && !changed.length, changed.join(", "));

// ---------- the CSS lets a theme do it ----------
const cssFiles = [];
const walk = (dir) => {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.isDirectory()) walk(join(dir, e.name));
    else if (e.name.endsWith(".css")) cssFiles.push(join(dir, e.name));
  }
};
walk("public/css");
const raw = [];
let lifted = 0;
for (const f of cssFiles) {
  const css = plantCss(read(f));
  for (const [decl] of css.matchAll(/box-shadow:[^;}]*/g)) {
    if (/(^|[\s:,])0 [1-6]px 0 var\(/.test(decl)) raw.push(`${f}: ${decl.slice(0, 60)}`);
    lifted += (decl.match(/var\(--lift, 1\)/g) ?? []).length;
  }
  for (const [m] of css.matchAll(/translateY\([1-6]px\)/g)) raw.push(`${f}: ${m}`);
}
check(`every lifted edge and every press down goes through --lift (${lifted} edges)`, !raw.length && lifted > 60, raw.slice(0, 3).join(" · "));
const redesign = plantCss(read("public/css/lx/redesign.css"));
const faced = ["choice", "picture-choice", "study-card"].filter((part) => new RegExp(`data-part="${part}"[^{]*\\{[^}]*background: var\\(--face, none\\)`).test(redesign));
check("answers, picture answers and the study card take a theme's --face", faced.length === 3, `only ${faced}`);
check("a card takes --face, else its own well", read("public/css/lx/components.css").includes("background: var(--face, var(--well));"));
const shell = read("public/css/shell.css");
check("the header draws a theme's band at its foot, with room for it under the title", /app-header"\]::before \{[^}]*height: var\(--band-height, 0px\);[^}]*background: var\(--band, none\);/.test(shell) && /--header-room: calc\([^;]*var\(--band-room, 0px\)\)/.test(shell));
check("tokens.css: --lift is 1 unless a theme says otherwise", /\n\s+--lift: 1;/.test(read("public/css/lx/tokens.css")));

// ---------- Literata: our own file, offline, credited ----------
check("Literata is a file of the app's own (no font server), with its licence", existsSync(join(ROOT, "public/fonts/literata-semibold.woff2")) && /Literata Project Authors/.test(read("public/fonts/literata-OFL.txt")));
check("tokens.css loads it for every weight (one SemiBold file, so no weight is faked)", /font-family: "Literata"; src: url\("\/fonts\/literata-semibold\.woff2"\) format\("woff2"\); font-weight: 100 900;/.test(read("public/css/lx/tokens.css")));
check("the service worker keeps it for offline", read("public/sw.js").includes('"/fonts/literata-semibold.woff2",'));
check("NOTICE credits it", /Literata[\s\S]{0,200}SIL Open Font\s+License 1\.1/.test(read("NOTICE")));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

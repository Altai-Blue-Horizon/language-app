// Our symbols are plain shapes in our own colors, and nothing else: every symbol (lx/symbols.js) and path stop (lx/stop-art.js) against
// scripts/art-rules.mjs, and art.css against the palette. A table of what must be refused shows the rules can say no: a script, anything that
// reaches outside, a font, a fixed color. (The word drawings these rules were first for are parked: parked/word-drawings.) Exit 0 = pass.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { ART_BYTES, ART_ID, ART_TOKENS, checkArt } from "./art-rules.mjs";
import { SYMBOL_NAMES, symbolFile } from "../public/js/lx/symbols.js";
import { STOP_THEMES, stopArtFile } from "../public/js/lx/stop-art.js";
import { STUDIED_DOTS, STUDIED_SPLAT } from "../public/js/character/rig/inkdrop/today-throw.js";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");
let failed = 0;
const check = (name, problems) => {
  const list = [problems].flat().filter(Boolean);
  if (list.length) failed++;
  console.log(`${list.length ? "FAIL" : "ok  "}  ${name}${list.length ? `: ${list.slice(0, 8).join("; ")}` : ""}`);
};

// ---------- what must be refused ----------
const open = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"';
const sky = "var(--art-sky,#58ADEB)";
const svg = (inner, attrs = open) => `<svg ${attrs}>${inner}</svg>`;
const good = svg(`<clipPath id="c"><rect width="9" height="9"/></clipPath><g clip-path="url(#c)"><rect width="9" height="9" fill="${sky}"/></g><circle cx="1" cy="1" r="1" fill="none" stroke="${sky}"/>`);
check("a plain drawing passes (so what follows is refused for its own reason)", checkArt(good));
check("a line may be drawn: the list allows it, so its x1, y1, x2 and y2 must parse", checkArt(svg(`<line x1="1" y1="2" x2="30" y2="40" stroke="${sky}" stroke-width="2"/>`)));
const REFUSED = {
  "a script": svg("<script>x()</script>"),
  "an empty script": svg("<script/>"),
  "a capital SCRIPT": svg("<SCRIPT/>"),
  "an onload": svg("", `${open} onload="x()"`),
  "an onclick on a shape": svg(`<rect width="1" height="1" onclick="x()"/>`),
  "an image": svg('<image href="https://evil.example/a.png"/>'),
  "foreignObject": svg('<foreignObject width="1" height="1"></foreignObject>'),
  "a use": svg('<use href="https://evil.example/a.svg#b"/>'),
  "a same-file use": svg('<use href="#b"/>'),
  "an anchor": svg('<a href="https://evil.example/"><rect width="1" height="1"/></a>'),
  "a style element": svg("<style>rect{fill:red}</style>"),
  "a style attribute": svg('<rect width="1" height="1" style="fill:red"/>'),
  "text": svg("<text>hi</text>"),
  "a font": svg('<font-face font-family="x"/>'),
  "an animation": svg('<animate attributeName="x" to="1"/>'),
  "a set": svg('<set attributeName="x" to="1"/>'),
  "a filter": svg("<filter/>"),
  "a pattern": svg("<pattern/>"),
  "a gradient": svg("<linearGradient/>"),
  "a mask": svg("<mask/>"),
  "an element named like a built-in": svg("<constructor/>"),
  "a fixed color": svg('<rect width="1" height="1" fill="#ff0000"/>'),
  "a named color": svg('<rect width="1" height="1" fill="red"/>'),
  "currentColor": svg('<rect width="1" height="1" fill="currentColor"/>'),
  "a token that isn't ours": svg('<rect width="1" height="1" fill="var(--evil,#58ADEB)"/>'),
  "a token's fallback off the palette": svg('<rect width="1" height="1" fill="var(--art-sky,#000000)"/>'),
  "a paint from a URL": svg('<rect width="1" height="1" fill="url(https://evil.example/a.svg#b)"/>'),
  "a stroke from a URL": svg('<rect width="1" height="1" stroke="url(#a)"/>'),
  "a clip from a URL": svg('<rect width="1" height="1" clip-path="url(https://evil.example/a.svg#b)"/>'),
  "a clip it doesn't have": svg('<rect width="1" height="1" clip-path="url(#nope)"/>'),
  "a data: URL": svg('<rect width="1" height="1" fill="url(data:image/svg+xml,x)"/>'),
  "a line's end that isn't a number": svg('<line x1="url(x)" y1="2" x2="3" y2="4"/>'),
  "a numbered attribute a shape doesn't have": svg('<rect x1="1" width="1" height="1"/>'),
  "a numbered attribute no shape has": svg('<line x3="1" y1="2" x2="3" y2="4"/>'),
  "a numbered handler": svg('<rect onload1="x()" width="1" height="1"/>'),
  "a comment": svg("<!-- x -->"),
  "text between shapes": svg('hello<rect width="1" height="1"/>'),
  "a doctype": `<!DOCTYPE svg>${svg("")}`,
  "an entity": `<!DOCTYPE svg [<!ENTITY a "b">]>${svg("")}`,
  "an XML declaration": `<?xml version="1.0"?>${svg("")}`,
  "an entity in a value": svg('<rect width="&a;" height="1"/>'),
  "a CDATA": svg("<![CDATA[x]]>"),
  "a second namespace": svg("", `${open} xmlns:xlink="http://www.w3.org/1999/xlink"`),
  "another namespace": svg("", 'xmlns="https://evil.example/" viewBox="0 0 200 200"'),
  "no namespace": svg("", 'viewBox="0 0 200 200"'),
  "a viewBox that isn't square": svg("", 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"'),
  "an svg inside": svg(svg("")),
  "two drawings": good + good,
  "a shape outside the svg": `${good}<rect width="1" height="1"/>`,
  "never closed": `<svg ${open}><g>`,
  "closed out of turn": `<svg ${open}><g></svg></g>`,
  "the same attribute twice": svg('<rect width="1" width="2" height="1"/>'),
  "the same id twice": svg('<clipPath id="a"></clipPath><clipPath id="a"></clipPath>'),
  "a path with something else in it": svg('<path d="M0 0L1 1url(x)"/>'),
  "a transform with something else in it": svg('<g transform="translate(1 1) url(x)"></g>'),
  "too heavy": svg(`<rect width="1" height="1" fill="${sky}"/>`.repeat(Math.ceil(ART_BYTES / 40))),
  "not text": null,
};
const passed = Object.entries(REFUSED).filter(([, text]) => !checkArt(text).length).map(([name]) => name);
check(`refuses ${Object.keys(REFUSED).length} things a drawing may not be`, passed.map((name) => `${name} passed`));
check("a word picture may not take its color from the page; a symbol may", [
  !checkArt(svg('<rect width="1" height="1" fill="currentColor"/>')).length && "a picture with currentColor passed",
  checkArt(svg('<rect width="1" height="1" fill="currentColor"/>'), { symbol: true }).length && "a symbol with currentColor was refused",
  !checkArt(svg('<rect width="1" height="1" fill="red"/>'), { symbol: true }).length && "a symbol with a fixed color passed",
]);
check("a word picture may not name a moving part; a symbol may", [
  !checkArt(svg('<g class="a"></g>')).length && "a picture with a class passed",
  checkArt(svg('<g class="a"></g>'), { symbol: true }).length && "a symbol with a class was refused",
  !checkArt(svg('<g class="a b"></g>'), { symbol: true }).length && "a class that isn't plain passed",
]);
const NAMES_REFUSED = ["", "../x", "a/b", "a.svg", "A", "a b", "a--b", "-a", "a-", "https://evil.example/a", "constructor%2f", "a\n"];
check("a concept's id is never a path or a URL", NAMES_REFUSED.filter((id) => ART_ID.test(id)).map((id) => JSON.stringify(id)));

// ---------- every symbol ----------
check(`every symbol passes (${SYMBOL_NAMES.length})`, SYMBOL_NAMES.flatMap((name) => checkArt(symbolFile(name), { symbol: true }).map((p) => `${name}: ${p}`)));
check("no symbol's ids need more than the file (each is made unique when it's drawn)", SYMBOL_NAMES.filter((name) => /url\((?!#)/.test(symbolFile(name))));
check("no game drawing is left in symbols.js", SYMBOL_NAMES.filter((name) => /^game-/.test(name)));
// The lesson path's stops: real solids that are the buttons themselves, one per theme symbol, plus the grand stop. Each has the two parts a press moves.
check(`every path stop passes (${STOP_THEMES.length})`, STOP_THEMES.flatMap((theme) => checkArt(stopArtFile(theme), { symbol: true }).map((p) => `${theme}: ${p}`)));
check("every lesson theme has its stop, and so does the grand stop", [...SYMBOL_NAMES.filter((name) => name.startsWith("theme-") && name !== "theme-unit").map((name) => name.slice(6)), "unit"].filter((theme) => !STOP_THEMES.includes(theme)));
check("every stop has a far half that stays and a near half that presses", STOP_THEMES.filter((theme) => !stopArtFile(theme).includes('class="lx-stop-lip"') || !stopArtFile(theme).includes('class="lx-stop-top"')));

const studied = symbolFile("studied");
check("Tinta's throw settles into the studied symbol's own outline", [
  !studied.includes(STUDIED_SPLAT) && "its splat differs from the rig's",
  ...STUDIED_DOTS.filter(([x, y, r]) => !studied.includes(`cx="${x}" cy="${y}" r="${r}"`)).map(([x, y]) => `its dot at ${x},${y} differs from the rig's`),
]);

// ---------- the palette, in the one stylesheet and the rules ----------
const css = readFileSync(join(ROOT, "public/css/lx/art.css"), "utf8");
const color = /:root\s*\{([\s\S]*?)\}/.exec(css)?.[1] ?? "";
const inColor = Object.fromEntries([...color.matchAll(/--art-([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map(([, name, hex]) => [name, hex.toUpperCase()]));
const ink = /\[data-art="theme"\] \{\s*--art-tile([\s\S]*?)\}/.exec(css)?.[1] ?? "";
const inInk = new Set([...`--art-tile${ink}`.matchAll(/--art-([a-z-]+):/g)].map(([, name]) => name));
check("art.css colors every token as the rules do", [
  ...Object.entries(ART_TOKENS).filter(([name, hex]) => inColor[name] !== hex).map(([name, hex]) => `${name}: ${inColor[name]} in art.css, ${hex} in the rules`),
  ...Object.keys(inColor).filter((name) => name !== "tile" && !ART_TOKENS[name]).map((name) => `${name} isn't in the rules`),
  !inColor.tile && "no tile",
]);
check("art.css has every token in the theme's ink", [...Object.keys(ART_TOKENS), "tile"].filter((name) => !inInk.has(name)).map((name) => `${name} has no ink`));

// ---------- fetched when needed, not in the shell ----------
const sw = readFileSync(join(ROOT, "public/sw.js"), "utf8");
const shell = /const SHELL = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? "";
const never = /const NEVER_CACHE = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? "";
check("the shell has the loader, symbols and palette, and no word picture", [
  ...["/css/lx/art.css", "/js/lx/symbols.js", "/js/study/pictures.js"].filter((path) => !shell.includes(`"${path}"`)).map((path) => `${path} isn't in it`),
  shell.includes('"/pictograms/') && "a word picture's in it",
  !never.includes('"/pictograms/"') && "the worker would keep word pictures (they have their own cache)",
]);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

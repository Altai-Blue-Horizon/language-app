// The app wears the NGO's design (Rafael, 10 Dec 2026): Onest for all its words; the site's own pages (signing in) in the NGO's two
// themes by the phone's light or dark; progress (a session's steps, the path strip, the streak, Home's bars) in the theme's own way-forward
// color, never the drop's violet, which only came from the character (off now); the installed app's colors Blue Horizon's ground. Since 13 Dec
// 2026 the NGO's themes are its design system's (theme-presets.js OURS): the public pages and the installed app follow them, read from there.
//   node scripts/test-app-look.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const P = await import("../public/js/lx/theme-presets.js");
const DAY = P.readyTokens("abh"), NIGHT = P.readyTokens("abh-night");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");
let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
for (const css of ["public/css/lx/tokens.css", "public/css/app.css", "public/css/site.css"]) {
  const ui = /--type-ui:\s*([^;]*);/.exec(read(css))?.[1] ?? "";
  check(`${css}: the words are in Onest first`, ui.startsWith('"Onest"'), ui.slice(0, 40));
}
const boot = read("public/js/lx/theme-boot.js");
check("the site's own pages wear the NGO's themes, by the phone's light or dark", /theme: "abh-night", ready: NIGHT_READY/.test(boot) && /theme: "abh", ready: DEFAULT_READY/.test(boot) && !/hasAttribute\("data-site-look"\)\) return;/.test(boot));
const know = read("public/css/lx/know.css");
check("progress follows the theme's way forward, not the character's ink", /--art-violet: var\(--progress-ink, var\(--go\)\)/.test(know) && !/\[data-tinta-themed\]/.test(know));
const manifest = JSON.parse(read("public/manifest.webmanifest"));
const ground = DAY["--canvas"];
check("the installed app's colors are Blue Horizon's ground", manifest.background_color === ground && manifest.theme_color === ground, `${manifest.background_color} ${manifest.theme_color}, want ${ground}`);
check("the app's page asks for a bar in Blue Horizon's ground", read("public/app/index.html").includes(`<meta name="theme-color" content="${ground}">`));
for (const page of ["public/login/index.html", "public/privacy.html", "public/terms.html"]) {
  const html = read(page);
  check(`${page}: its bar in the NGO's two grounds`, html.includes(`content="${ground}" media="(prefers-color-scheme: light)"`) && html.includes(`content="${NIGHT["--canvas"]}" media="(prefers-color-scheme: dark)"`));
}
// Privacy and Terms (Rafael, 10 Dec 2026): our own drafts, said to be drafts until the board approves them, in the NGO's colors, at the
// addresses the app links.
for (const page of ["privacy", "terms"]) {
  const html = read(`public/${page}.html`);
  check(`/${page}: ours, marked as a draft for the board`, /· Blue Horizon<\/title>/.test(html) && /not yet approved by the board of Altai Blue Horizon/.test(html));
}
const site = read("public/css/site.css");
const siteWears = (tokens) => ["--canvas", "--ink-1", "--ink-2", "--go", "--on-go", "--line-strong"].every((n) => site.includes(`${n}: ${tokens[n]};`));
check("the public pages wear the NGO's two themes, as theme-presets.js has them", siteWears(DAY) && siteWears(NIGHT) && !/#7c5ce6/i.test(site), "write site.css's tokens again from readyTokens");
check("the public pages' headings are the design system's Literata", site.includes(`--type-head: ${P.TYPEFACES.abh};`) && /font-family: "Literata"; src: url\("\/fonts\/literata-semibold\.woff2"\)/.test(site));
check("/privacy and /terms are served at the addresses the app links", /RewriteRule \^\(privacy\|terms\)\/\?\$ \$1\.html \[L\]/.test(read("scripts/deploy/app-test.htaccess")));
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

// The app wears the NGO's design (Rafael, 10 Dec 2026): Onest for all its words; the site's own pages (signing in) in the NGO's two
// themes by the phone's light or dark; progress (a session's steps, the path strip, the streak, Home's bars) in the theme's own way-forward
// color, never the drop's violet, which only came from the character (off now); the installed app's colors white.
//   node scripts/test-app-look.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
check("the installed app's colors are the NGO's white", manifest.background_color === "#ffffff" && manifest.theme_color === "#ffffff", `${manifest.background_color} ${manifest.theme_color}`);
check("the app's page asks for a white bar", /<meta name="theme-color" content="#ffffff">/.test(read("public/app/index.html")));
// Privacy and Terms (Rafael, 10 Dec 2026): our own drafts, said to be drafts until the board approves them, in the NGO's colors, at the
// addresses the app links.
for (const page of ["privacy", "terms"]) {
  const html = read(`public/${page}.html`);
  check(`/${page}: ours, marked as a draft for the board`, /· Blue Horizon<\/title>/.test(html) && /not yet approved by the board of Altai Blue Horizon/.test(html));
}
check("the public pages wear the NGO's colors", /--canvas: #1e3d58;/.test(read("public/css/site.css")) && /--canvas: #ffffff;/.test(read("public/css/site.css")) && !/#7c5ce6/i.test(read("public/css/site.css")));
check("/privacy and /terms are served at the addresses the app links", /RewriteRule \^\(privacy\|terms\)\/\?\$ \$1\.html \[L\]/.test(read("scripts/deploy/app-test.htaccess")));
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

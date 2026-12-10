// The app's pictures are the NGO's (Rafael, 10 Dec 2026): the icon sources in public/icons/ (the app icon, the maskable icon, the
// tab icon, the badge and the mark at sign-in and in the sidebar) draw the logo of Altai Blue Horizon, never the ink drop, and the
// loading screen and the sign-in page show the mark. The PNGs are rendered from these sources by scripts/build-icons.mjs.
//   node scripts/test-app-pictures.mjs   (exit 0 = pass)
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
// The mark's own colors: its ring and peaks (#79ADDA) and its eagles (#FFD367); the drop's rig named its paths b0o, b1o, … and its parts sp-…
const OURS = /the logo of Altai Blue Horizon|the NGO's mark/;
const DROP = /id="b\d+o"|class="sp-|#7C5CE6/;
for (const name of ["mark.svg", "app-icon.svg", "icon-maskable.svg", "icon.svg", "badge.svg"]) {
  const svg = read(`public/icons/${name}`);
  check(`${name} is the NGO's mark`, OURS.test(svg) && (name === "badge.svg" ? /#FFFFFF/.test(svg) : /#79ADDA/.test(svg) && /#FFD367/.test(svg)), "another drawing");
  check(`${name} draws no ink drop`, !DROP.test(svg), "the drop's paths are in it");
}
const loading = /<div class="lx-loading">([\s\S]*?)<\/div>/.exec(read("public/app/index.html"))?.[1] ?? "";
check("the loading screen shows the mark, then the app's name", /src="\/icons\/mark\.svg"/.test(loading) && /Blue Horizon/.test(loading) && !/<svg/.test(loading), loading.slice(0, 120));
check("the sign-in page shows the mark", /class="lx-signin-mark" src="\/icons\/mark\.svg"/.test(read("public/login/index.html")));
// No character until our own mascot comes: the drop is drawn nowhere, and no splash of it plays.
check("the app shows no character (the drop's place stays empty)", /export const CHARACTER_SHOWN = false;/.test(read("public/js/lx/ui.js")));
check("no splash plays on the day's first open", /var CHARACTER_SPLASH = false;/.test(read("public/js/lx/theme-boot.js")) && !/import\("\.\.\/character\/splash-run\.js"\)/.test(read("public/js/shell/main.js")));
const splash = /<div class="lx-splash"[^>]*>([\s\S]*?)<\/div>/.exec(read("public/app/index.html"))?.[1] ?? "";
check("the first frame is the mark", /href="\/icons\/mark\.svg"/.test(splash) && !/<path/.test(splash), splash.slice(0, 120));
check("the launch images' frame is the mark on white", OURS.test(read("public/icons/startup.svg")) && /fill="#FFFFFF"/.test(read("public/icons/startup.svg")) && !DROP.test(read("public/icons/startup.svg")));
check("the share card draws the mark", /markForCard/.test(read("public/js/know/celebration-ui.js")) && /\/icons\/mark\.svg/.test(read("public/js/know/share-card.js")));
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

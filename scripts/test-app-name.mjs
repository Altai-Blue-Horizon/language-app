// The app is Blue Horizon (Rafael, 10 Dec 2026): no word, page or file the app serves (public/) names Lexicommons or lexicommons.com,
// except the places listed in LEFT below, each with why. Code comments don't count (nobody using the app sees them), nor names stored
// on devices or inside files (a database's or a file format's name: renaming them would lose what learners have kept). The credit the
// licences ask for is one of the places left; the others are to go in the steps named.
// A place listed that no longer names it fails too, so the list only shrinks.
//   node scripts/test-app-name.mjs   (exit 0 = pass)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NAME = /Lexicommons|lexicommons\.com|github\.com\/Imaginative-Prompting\/lexicommons/;

// file → the words of each string or line there that may still name it, and why.
const LEFT = {
  // The credit the licences ask for: Settings → About, "Based on Lexicommons", its licences, and a link to it.
  "public/js/i18n/en/settings.js": ["Based on Lexicommons", "the line under “Based on Lexicommons”", "Lexicommons is a name"],
  "public/js/shell/settings.js": ["https://github.com/Imaginative-Prompting/lexicommons"],
  // The terms say where the courses and the code come from, under which licences (the same credit, in the legal text).
  "public/terms.html": ["based on the open content of Lexicommons", "based on Lexicommons' code"],
  // The content's own credit (CC BY-SA): who wrote Lexicommons' grammar notes, Dutch series and book layers, kept with that content.
  "public/js/lang/grammar.js": ["Lexicommons", "First drafted by Lexicommons, open to correction."],
  "public/js/lang/nl.js": ["Lexicommons' Dutch word series"],
  "public/js/read/book-format.js": ["Made for Lexicommons with an AI model and checked sentence by sentence"],
  // A header name the app and its service worker read back: invisible, and kept so stored copies still match.
  "public/js/study/clips.js": ["X-Lexicommons-Kept-At"],
  // Step "pictures" (10 Dec 2026): the drop and its loading drawing go.
  "public/js/lx/parts.js": ["Tinta, Lexicommons' character"],
  // Step "the demo pages": Rafael decides what each becomes. (The front page went: parked/front-page/; Privacy and Terms are ours.)
  "public/design/index.html": ["*"],
  "public/try/index.html": ["*"],
  "public/js/design.js": ["*"],
  "public/js/design-explore.js": ["*"],
  "public/edge-test/run.js": ["*"],
};

/** The strings in a script, comments left out: [line, text]. Good enough for this app's code (a regex literal with a quote is rare). */
function stringsOf(text) {
  const found = [];
  let line = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "\n") line++;
    else if (c === "/" && text[i + 1] === "/" && text[i - 1] !== ":") {
      while (i < text.length && text[i] !== "\n") i++;
      line++;
    } else if (c === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      line += (text.slice(i, end < 0 ? text.length : end).match(/\n/g) ?? []).length;
      i = end < 0 ? text.length : end + 1;
    } else if (c === "/" && /[(,=:[!&|?{};+\-*%<>~^]|^$/.test(text.slice(0, i).trimEnd().slice(-1))) {
      // A regex literal (after an operator or a bracket): skipped to its closing slash, a class's included.
      let inClass = false;
      for (i++; i < text.length && text[i] !== "\n"; i++) {
        if (text[i] === "\\") i++;
        else if (text[i] === "[") inClass = true;
        else if (text[i] === "]") inClass = false;
        else if (text[i] === "/" && !inClass) break;
      }
    } else if (c === '"' || c === "'" || c === "`") {
      const at = line;
      let j = i + 1;
      while (j < text.length && text[j] !== c) {
        if (text[j] === "\\") j++;
        else if (text[j] === "\n") line++;
        j++;
      }
      found.push([at, text.slice(i, j + 1)]);
      i = j;
    }
  }
  return found;
}

/** Each place in public/ that names it: { file, line, text }. */
export function namings(dir = join(ROOT, "public")) {
  const out = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else {
        const file = relative(ROOT, full);
        if (/\.(m?js)$/.test(name)) {
          for (const [line, text] of stringsOf(readFileSync(full, "utf8"))) if (NAME.test(text)) out.push({ file, line, text });
        } else if (/\.(html|css|json|webmanifest|svg|txt)$/.test(name)) {
          const text = readFileSync(full, "utf8").replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " ")).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
          text.split("\n").forEach((l, k) => NAME.test(l) && out.push({ file, line: k + 1, text: l.trim() }));
        }
      }
    }
  };
  walk(dir);
  return out;
}

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const found = namings();
const allowed = (n) => (LEFT[n.file] ?? []).some((words) => words === "*" || n.text.includes(words));
const stray = found.filter((n) => !allowed(n));
check("nothing the app serves names Lexicommons, but the places left", stray.length === 0, stray.map((n) => `\n  ${n.file}:${n.line} ${n.text.slice(0, 120)}`).join(""));
for (const [file, words] of Object.entries(LEFT)) {
  for (const w of words) {
    const still = found.some((n) => n.file === file && (w === "*" || n.text.includes(w)));
    check(`a place left still names it (else take it off the list): ${file} ${w === "*" ? "" : w.slice(0, 40)}`, still, "it doesn't any more");
  }
}
check("Settings → About credits Lexicommons and its licences", /"settings\.about\.basedOn": \["Based on Lexicommons"/.test(readFileSync(join(ROOT, "public/js/i18n/en/settings.js"), "utf8")) && /basedOnRow\(\)/.test(readFileSync(join(ROOT, "public/js/shell/settings.js"), "utf8")));
check("the app's source code is ours (the AGPL offers it to everyone who uses the app)", /const SOURCE_URL = "https:\/\/github\.com\/Altai-Blue-Horizon\/language-app";/.test(readFileSync(join(ROOT, "public/js/shell/settings.js"), "utf8")));
check("the app's name is Blue Horizon", /"core\.appName": \["Blue Horizon"/.test(readFileSync(join(ROOT, "public/js/i18n/en/core.js"), "utf8")));
const manifest = JSON.parse(readFileSync(join(ROOT, "public/manifest.webmanifest"), "utf8"));
check("the installed app is called Blue Horizon", manifest.name === "Blue Horizon" && manifest.short_name === "Blue Horizon", `${manifest.name} / ${manifest.short_name}`);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

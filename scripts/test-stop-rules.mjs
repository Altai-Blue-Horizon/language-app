// The rules of a unit's stops other than its lessons (public/js/study/stop-rules.js; strategy "Four kinds of practice", "One unit test";
// Rafael, 13 Dec 2026), on a speaking task of its own (Roma's first): the unit test is 15 questions passed at 13 (85%), and a shorter unit's
// at 85% of its own; a speaking task's parts are found in what's said or written, whatever the case, accents and punctuation, a phrase only
// whole and in order, each part by any of its accepted ways; the model answer has every part; the speed round runs 60 seconds and needs 4
// well-known items.
//   node scripts/test-stop-rules.mjs   (exit 0 = pass)   PLANT=pass|parts runs it on a planted mistake (each must fail).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public/js/study/stop-rules.js");
const PLANTS = {
  pass: ["export const testPassMark = (n) => Math.ceil(n * TEST_PASS);", "export const testPassMark = (n) => Math.floor(n * TEST_PASS);"],
  parts: ["for (let i = 0; i + words <= tokens.length; i++) if (typedMatches(tokens.slice(i, i + words).join(\" \"), way, lang)) return true;", "if (said.toLowerCase().includes(way.split(\" \")[0])) return true;"],
};
async function load() {
  const plant = PLANTS[process.env.PLANT ?? ""];
  if (!plant) return import(pathToFileURL(FILE).href);
  const text = readFileSync(FILE, "utf8");
  if (!text.includes(plant[0])) throw new Error(`the plant ${process.env.PLANT} no longer matches stop-rules.js`);
  const copy = join(dirname(FILE), `.planted-${process.pid}.js`);
  writeFileSync(copy, text.replace(plant[0], plant[1]));
  try {
    return await import(pathToFileURL(copy).href);
  } finally {
    rmSync(copy, { force: true });
  }
}
const { TEST_QUESTIONS, testPassMark, partsSaid, SPEED_SECONDS, SPEED_LEAST } = await load();

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

check("the unit test: 15 questions, 13 right passes (85%)", TEST_QUESTIONS === 15 && testPassMark(15) === 13, `${TEST_QUESTIONS} / ${testPassMark(15)}`);
check("…a unit with fewer items: 85% of its own, rounded up (10 → 9, 7 → 6)", testPassMark(10) === 9 && testPassMark(7) === 6, `${testPassMark(10)} ${testPassMark(7)}`);
check("the speed round: 60 seconds, at least 4 well-known items", SPEED_SECONDS === 60 && SPEED_LEAST === 4);

// A speaking task of its own (unit 1's first one, as written on 13 Dec 2026), so the rule is tested whatever the course's content says.
const task = {
  id: "presentati", kind: "speaking", prompt: "You meet Giulia. Greet her, say your name and where you're from, and ask how she is.",
  parts: [
    { says: "greet her", accept: ["ciao", "buongiorno", "buonasera", "salve"] },
    { says: "say your name", accept: ["mi chiamo", "io sono", "sono", "il mio nome è"] },
    { says: "say where you're from", accept: ["sono di", "vengo da", "abito a", "abito in", "sono italiano", "sono italiana"] },
    { says: "ask how she is", accept: ["come stai", "stai bene", "come va"] },
  ],
  model: { text: "Ciao, Giulia! Mi chiamo Luca, sono di Bologna. Come stai?" },
};
const said = (text) => partsSaid(task, text, "it");
check("the model answer has every part", said(task.model.text).every(Boolean), JSON.stringify(said(task.model.text)));
check("case, accents and punctuation aside", said("CIAO!!! Mi chiamo Anna, sono di Zurigo... come stai").every(Boolean), JSON.stringify(said("CIAO!!! Mi chiamo Anna, sono di Zurigo... come stai")));
check("a part said another accepted way counts (buongiorno, io sono, vengo da, come va)", said("Buongiorno, io sono Anna, vengo da Zurigo. Come va?").every(Boolean), JSON.stringify(said("Buongiorno, io sono Anna, vengo da Zurigo. Come va?")));
check("a missing part is missing: no greeting, no question", JSON.stringify(said("Mi chiamo Anna, sono di Zurigo.")) === "[false,true,true,false]", JSON.stringify(said("Mi chiamo Anna, sono di Zurigo.")));
check("a phrase counts only whole and in order (\"chiamo mi\", \"come\" alone don't)", JSON.stringify(said("chiamo mi Anna, come?")) === "[false,false,false,false]", JSON.stringify(said("chiamo mi Anna, come?")));
check("nothing said, nothing found", said("").every((one) => one === false));

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

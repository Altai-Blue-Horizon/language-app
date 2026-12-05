// A language's shared grammar as data (public/js/lang/grammar.js): every language's revision 1 inside the app passes
// the check, and every pattern id ever published is still there (scripts/fixtures/pattern-ids.json: the list only
// grows); the check's every refusal, and the rule between revisions (the next number, every id kept, retire instead of
// remove); versions named by content, the library's key, the catalog's entry and its rules, a restore never taking a
// grammar back; installing only ever moving forward, and what's checked against it (a pack's pattern the newer
// revision adds, a retired one warned about, an id like "constructor" never a pattern); then the Worker's side
// (src/grammar.ts, R2 in memory): a pack checked against the library's revision once the catalog names it, a file that
// doesn't pass left out; a grammar's and its longer file's readings for their own words' forms (9 Nov 2026). Runs in Node:
// `node scripts/test-grammar.mjs` (exit 0 = pass).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { APP, workerEnv } from "./fixtures/worker-env.mjs";

const { env, sqlite } = workerEnv();
const grammarJs = await import(join(APP, "public/js/lang/grammar.js"));
const {
  GRAMMAR_FORMAT,
  SEED_SOURCE,
  checkGrammar,
  grammarCatalogueProblems,
  grammarChanges,
  grammarEntry,
  grammarKey,
  grammarNow,
  grammarRef,
  grammarText,
  grammarUrl,
  grammarVersion,
  keepsEveryId,
  newerGrammar,
  resetGrammar,
  seedGrammar,
  useGrammar,
  withGrammarEntry,
} = grammarJs;
const { LANGUAGES } = await import(join(APP, "public/js/lang/index.js"));
const { checkPack, buildView } = await import(join(APP, "public/js/study/pack-format.js"));
const { authoringItem } = await import(join(APP, "public/js/study/pack-authoring.js"));
const { catalogueProblems, emptyCatalogue } = await import(join(APP, "public/js/read/catalogue.js"));
const { BUILT_IN } = await import(join(APP, "public/js/packs/index.js"));
const { grammarReady } = await import(join(APP, "src/grammar.ts"));
const { checkItems } = await import(join(APP, "src/packs.ts"));

const FROZEN = JSON.parse(readFileSync(join(APP, "scripts/fixtures/pattern-ids.json"), "utf8"));

let failed = 0;
let passed = 0;
async function test(name, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(`ok    ${name}${detail ? `: ${detail}` : ""}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${error.message}`);
  }
}
const ok = (condition, message) => {
  if (!condition) throw new Error(message);
};
const eq = (a, b) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
};
const copy = (value) => structuredClone(value);
const said = (result, text) => [...result.errors].some((e) => e.message.includes(text));

// Dutch's revision 2, as an admin would publish it: one pattern added, one renamed, one retired.
function dutch2() {
  const next = copy(seedGrammar("nl"));
  next.revision = 2;
  next.patterns["test-added"] = { name: "A pattern added for the test", about: "Something the grammar didn't have: het huisje (the little house).", after: ["de-het"], source: { by: "A test", at: "2026-11-02" } };
  next.patterns.v2.name = "Verb second (renamed)";
  next.patterns.omte.retired = true;
  return next;
}

// ---------- revision 1, inside the app ----------




// ---------- the check ----------




// ---------- the open library ----------



// ---------- installed, and what's checked against it ----------

const starter = BUILT_IN[0];
// A pack of one starter sentence that's an example of the given pattern.
const packUsing = (pattern, id = "grammar-check") => ({ ...copy(starter), id, name: "Grammar check", items: [{ ...copy(starter.items[0]), concepts: [pattern] }] });




// ---------- the Worker's side ----------

const OWNER = "user-grammar";
sqlite.prepare("INSERT INTO users (id, name, created_at) VALUES (?, ?, ?)").run(OWNER, "Grammar", Date.now());
const aiItem = (pattern) => ({ ...authoringItem(starter.items[1], "nl"), id: undefined, patterns: [pattern] });

await test("the server checks against the library's revision once the catalog names it, and keeps it for good", async () => {
  resetGrammar("nl");
  const g = checkGrammar(dutch2()).grammar;
  const v = await grammarVersion(g);
  const first = await checkItems(env, OWNER, { language: "nl", items: [aiItem("test-added")] });
  ok(!first.ok && JSON.stringify(first.errors).includes("test-added"), JSON.stringify(first));
  await env.LIBRARY.put(grammarKey("nl", v), grammarText(g));
  await env.LIBRARY.put("catalogue.json", JSON.stringify(withGrammarEntry(emptyCatalogue(), "nl", grammarEntry(g, v))));
  const second = await checkItems(env, OWNER, { language: "nl", items: [aiItem("test-added")] });
  ok(second.ok, JSON.stringify(second));
  eq(grammarNow("nl").revision, 2);
  // A catalog restored to before it: the grammar here stays (packs checked since may use it).
  await env.LIBRARY.put("catalogue.json", JSON.stringify(emptyCatalogue()));
  await grammarReady(env, "nl");
  eq(grammarNow("nl").revision, 2);
  resetGrammar("nl");
});

await test("a grammar file that doesn't pass, or isn't what the catalog says, is left out: the one installed stays", async () => {
  resetGrammar("nl");
  // Its own content (a grammar fetched once is kept by its version: files are never changed), at its own key.
  const own = dutch2();
  own.patterns.v2.name = "Verb second (a file left out)";
  const g = checkGrammar(own).grammar;
  const v = await grammarVersion(g);
  const warned = [];
  const warn = console.warn;
  console.warn = (line) => warned.push(String(line));
  try {
    const cases = [
      ["missing", null],
      ["not a grammar", "{ nope"],
      ["another content", grammarText({ ...g, patterns: { ...g.patterns, v2: { ...g.patterns.v2, name: "Changed" } } })],
      ["an id taken away", grammarText({ ...g, patterns: Object.fromEntries(Object.entries(g.patterns).filter(([id]) => id !== "niet")) })],
    ];
    for (const [what, text] of cases) {
      env.LIBRARY.objects.delete(grammarKey("nl", v));
      if (text !== null) await env.LIBRARY.put(grammarKey("nl", v), text);
      await env.LIBRARY.put("catalogue.json", JSON.stringify(withGrammarEntry(emptyCatalogue(), "nl", grammarEntry(g, v))));
      await grammarReady(env, "nl");
      ok(grammarNow("nl").revision === 1, `${what}: installed`);
    }
  } finally {
    console.warn = warn;
  }
  ok(warned.length === 4 && warned.every((w) => w.includes("grammar_not_installed")), warned.join("\n"));
  resetGrammar("nl");
});

const moreOf = (grammar, concepts) => ({ format: "lexicommons-grammar-more", version: 1, language: grammar.language, concepts });
const MORE = { explain: "The verb comes second.", examples: [{ text: "Morgen werk ik thuis.", means: "Tomorrow I'm working at home.", literal: "Tomorrow work I at-home.", marks: [0, 1] }], contrasts: [{ with: "English", says: "English keeps I before the verb." }, { with: "question", says: "A question starts with the verb." }], mistakes: [{ wrong: "Morgen ik werk thuis.", right: "Morgen werk ik thuis.", why: "the verb comes second" }], source: { by: "Lexicommons", note: "Open to correction." } };






console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);

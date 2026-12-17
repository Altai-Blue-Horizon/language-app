// The shared grammar a device has once its library names one: each language's revision in parked/foreign-courses/library/catalogue-seed.json, checked and
// installed into the registry (lang/grammar.js useGrammar), as study/grammar.js does before a device checks any pack. A test that loads
// packs/ imports this first: Lexicommons' own packs may use a pattern from a later revision than the app's own (revision 1).
import { libraryFile, parkedSeed } from "./courses.mjs";
import { readFileSync } from "node:fs";
import { checkGrammar, grammarVersion, useGrammar } from "../../public/js/lang/grammar.js";

const seed = parkedSeed();
for (const [lang, entry] of Object.entries(seed.grammar ?? {})) {
  const checked = checkGrammar(JSON.parse(readFileSync(libraryFile(entry.url.replace(/^\/library\//, "")), "utf8")));
  if (!checked.grammar) throw new Error(`library/: ${lang}'s grammar is refused: ${checked.errors.map((e) => e.message).join(" ")}`);
  const version = await grammarVersion(checked.grammar);
  if (version !== entry.version) throw new Error(`library/: ${lang}'s grammar isn't version ${entry.version}`);
  useGrammar(checked.grammar, version);
}

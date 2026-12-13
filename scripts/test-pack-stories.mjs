// Stories and speaking tasks in a pack (public/js/study/pack-format.js; docs/course-format.md "Stories and speaking tasks in
// a pack"): a sound one is kept as written; each broken field is refused with a message naming it. Also a lesson's new
// words: up to 20 kept, more refused (never cut silently). What they may use is course-plan.js's (test-course-plan).
//   node scripts/test-pack-stories.mjs   (exit 0 = pass)
import { readFileSync } from "node:fs";
import { checkPack } from "../public/js/study/pack-format.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const base = JSON.parse(readFileSync(new URL("../packs/it-a1.json", import.meta.url), "utf8"));
const story = () => ({ id: "in-piazza", title: "In piazza", lines: [{ who: "Marco", text: "Ciao, Giulia!", means: "Hi, Giulia!", words: [["Ciao,"], ["Giulia"]], chunks: ["ciao"] }, { text: "Come stai?", means: "How are you?", words: [["Come"], ["stai"]], chunks: ["come-stai"] }], glossed: { piazza: "square" }, questions: [{ q: "Who says hi?", options: ["Marco", "Giulia"], answer: 0 }] });
const task = () => ({ id: "presentati", kind: "speaking", prompt: "Introduce yourself.", parts: [{ says: "greet", accept: ["ciao", "buongiorno"] }, { says: "your name", accept: ["mi chiamo", "sono"] }], model: { text: "Ciao, sono Rafael.", words: [["Ciao,"], ["sono", "essere"], ["Rafael"]], chunks: ["ciao"] } });
const withParts = (change = () => {}) => {
  const pack = structuredClone(base);
  pack.stories = [story()];
  pack.tasks = [task()];
  change(pack);
  return checkPack(pack, { installed: [] });
};
const refused = (name, change, pattern) => {
  const { pack, errors } = withParts(change);
  check(name, !pack && errors.some((e) => pattern.test(e.message)), pack ? "it was kept" : errors.map((e) => e.message).join(" | "));
};

{
  const { pack, errors } = withParts();
  check("a sound story and task are kept", pack && !errors.length, errors.map((e) => e.message).join(" | "));
  check("the story is kept as written", JSON.stringify(pack?.stories) === JSON.stringify([story()]), JSON.stringify(pack?.stories));
  check("the task is kept as written", JSON.stringify(pack?.tasks) === JSON.stringify([task()]), JSON.stringify(pack?.tasks));
  const bare = structuredClone(base);
  delete bare.stories;
  delete bare.tasks;
  const plain = checkPack(bare, { installed: [] }).pack;
  check("a pack without them carries neither", plain && !("stories" in plain) && !("tasks" in plain));
}

refused("a story without lines is refused", (p) => (p.stories[0].lines = []), /stories\[0\]\.lines has 0 entries/);
refused("a line without its meaning is refused", (p) => delete p.stories[0].lines[0].means, /stories\[0\]\.lines\[0\]\.means is missing/);
refused("a line's word that isn't [text] or [text, lemma] is refused", (p) => (p.stories[0].lines[0].words[0] = ["Ciao", "ciao", "x"]), /is \[text\] or \[text, lemma\]/);
refused("a line's phrase not in the pack is refused", (p) => (p.stories[0].lines[0].chunks = ["arrivederla"]), /the phrase "arrivederla" isn't one of the pack's chunks/);
refused("a story without questions is refused", (p) => (p.stories[0].questions = []), /questions has 0 entries/);
refused("a question whose answer isn't one of its options is refused", (p) => (p.stories[0].questions[0].answer = 2), /answer is the place of the right option/);
refused("a question with one option is refused", (p) => (p.stories[0].questions[0].options = ["Marco"]), /options has 1 entry/);
refused("two stories with one id are refused", (p) => p.stories.push(story()), /another story has the id in-piazza/);
refused("a task of another kind is refused", (p) => (p.tasks[0].kind = "writing"), /kind is "speaking"/);
refused("a task without parts is refused", (p) => (p.tasks[0].parts = []), /parts has 0 entries/);
refused("a part with no way to say it is refused", (p) => (p.tasks[0].parts[0].accept = []), /accept has 0 entries/);
refused("a task without a model answer is refused", (p) => delete p.tasks[0].model, /a task has a model answer/);
refused("a model's phrase not in the pack is refused", (p) => (p.tasks[0].model.chunks = ["nope"]), /the phrase "nope" isn't one of the pack's chunks/);

{
  // A lesson's new words: 20 kept, 21 refused, never cut.
  const pack = structuredClone(base);
  const lesson = pack.lessons[0];
  lesson.words = Array.from({ length: 20 }, (_, k) => ({ lemma: `parola${k}`, forms: [`parola${k}`], means: "word" }));
  const kept = checkPack(pack, { installed: [] }).pack;
  check("a lesson keeps up to 20 new words", kept?.lessons[0].words.length === 20, String(kept?.lessons[0].words.length));
  lesson.words.push({ lemma: "parola20", forms: ["parola20"], means: "word" });
  const over = checkPack(pack, { installed: [] });
  check("a lesson with 21 new words is refused, not cut", !over.pack && over.errors.some((e) => /teaches at most 20 new words/.test(e.message)), over.errors.map((e) => e.message).join(" | "));
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

// A unit's stops other than its lessons (strategy "Four kinds of practice"; Rafael, 13 Dec 2026, built the same night without mockups first,
// reviewed on staging): each a page of its own at #study/stop/<kind>/<unit id>, opened from the unit's panel.
//   story     input: the story or dialogue, line by line, each heard and its meaning a tap away, its glossed new words marked; then its
//             questions. Answered, the stop is done (the score is shown, never a gate).
//   speed     fluency: the unit's well-known items, as many as you can in 60 seconds (what it means, four choices); the score to beat next
//             time. Mistakes don't lower tiers: nothing here is recorded as an answer, only the run and its score.
//   speaking  output: the task, said (the phone's recognition, where it works) or written ("Can't speak now", and always offline): each part
//             it must contain checked in what was said; all there, the stop is done; the model answer shown.
//   test      the unit test (one test, three places: the last stop, "Skip this unit", later "Refresh"): 15 items of the unit, its words and
//             phrases, each typed from its meaning (recall), passed at 85% (13 of 15); passed, the unit is done. Its answers count as the
//             answers they are (type-word evidence).
// A stop finished is a row in the evidence (course-now.js finishStop), so it syncs with the rest.

import { el } from "../lx/ui.js";
import * as ui from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { t } from "../lx/i18n.js";
import { courseNow, finishStop, STOP_PREFIX } from "./course-now.js";
import { stopKey } from "./course-network.js";
import { stopKind } from "./course-plan.js";
import { learning } from "./learning.js";
import { pathLessons } from "./path.js";
import { shownThing } from "./lesson.js";
import { TESTS, record, unitEvidence, unitState } from "./progress.js";
import { typedMatches } from "./typed.js";
import { wordSubjectVariants } from "./subjects.js";
import { ITEMS } from "./content.js";
import { SPEED_LEAST, SPEED_SECONDS, TEST_QUESTIONS, partsSaid, testPassMark } from "./stop-rules.js";
import * as voice from "./voice.js";
import { languageCode, listen } from "../speech/speech.js";

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
/** A unit's items as the screens show them: its lessons' new things, each { unit, text (with its article), means }. */
export function unitEntries(plan, unitId) {
  const unit = plan.units.find((one) => one.id === unitId);
  const refs = new Set(unit?.path.filter((stop) => stopKind(stop) === "lesson").map((stop) => stop.lesson) ?? []);
  const out = new Map();
  for (const lesson of pathLessons()) {
    if (!refs.has(lesson.id)) continue;
    for (const thing of lesson.things ?? []) {
      if (thing.formOnly || out.has(thing.unit)) continue;
      const shown = shownThing(thing);
      out.set(thing.unit, { unit: thing.unit, text: shown.text, means: shown.means });
    }
  }
  return [...out.values()];
}

// The page's frame: its title, a way back to Learn, and its body.
function frame(page, title, ...body) {
  page.replaceChildren(el("div", { class: "lx-stop-page" }, ui.pageTitle(title), ...body));
}
const backToLearn = () => el("a", { part: "button", variant: "go", "data-block": "", href: "#study", class: "lx-stop-done" }, t("study.stop.backToLearn"));

// ---------- the story ----------

function storyPage(page, { unit, story, key }) {
  const lang = learning();
  const glossed = story.glossed ?? {};
  const lineNode = (line) => {
    const means = el("p", { class: "lx-story-means", hidden: true }, line.means);
    const words = line.words.map(([text, lemma]) => {
      const gloss = lemma && glossed[lemma];
      return gloss ? el("span", { class: "lx-story-gloss", title: gloss, tabindex: "0", "aria-label": `${text} (${gloss})` }, text) : text;
    });
    const text = el("span", { lang, class: "lx-story-text" }, ...words.flatMap((w, i) => (i ? [" ", w] : [w])));
    const speak = voice.hearsWord(line.text) ? ui.speakButton(() => voice.speakWord(line.text), { label: t("study.stop.hearLine") }) : null;
    return el(
      "li",
      { class: "lx-story-line" },
      line.who ? el("span", { class: "lx-story-who" }, line.who) : null,
      el("div", { class: "lx-story-say" }, speak, text),
      el("button", { type: "button", class: "lx-story-show", onclick: (event) => ((means.hidden = !means.hidden), (event.currentTarget.textContent = means.hidden ? t("study.stop.showMeaning") : t("study.stop.hideMeaning"))) }, t("study.stop.showMeaning")),
      means,
    );
  };
  const glossNote = Object.keys(glossed).length ? el("p", { class: "lx-story-note" }, t("study.stop.glossNote")) : null;
  const answers = new Map();
  const result = el("div", { class: "lx-story-result" });
  const questions = story.questions.map((question, q) =>
    el(
      "fieldset",
      { class: "lx-story-question" },
      el("legend", {}, question.q),
      ...question.options.map((option, o) =>
        el(
          "button",
          {
            type: "button",
            part: "choice",
            onclick: (event) => {
              if (answers.has(q)) return;
              answers.set(q, o === question.answer);
              const set = event.currentTarget.parentElement;
              for (const [i, b] of [...set.querySelectorAll("button")].entries()) b.setAttribute("data-state", i === question.answer ? "right" : i === o ? "wrong" : "dimmed");
              if (answers.size === story.questions.length) finish();
            },
          },
          option,
        ),
      ),
    ),
  );
  const finish = () => {
    const right = [...answers.values()].filter(Boolean).length;
    finishStop(key, { activity: "story", score: right });
    result.replaceChildren(el("p", { class: "lx-stop-score" }, t("study.stop.storyScore", { right, total: story.questions.length })), backToLearn());
  };
  frame(
    page,
    story.title,
    el("p", { class: "lx-stop-lead" }, t("study.stop.storyLead")),
    glossNote,
    el("ol", { class: "lx-story-lines" }, ...story.lines.map(lineNode)),
    el("h2", { class: "lx-stop-heading" }, t("study.stop.questions")),
    ...questions,
    result,
  );
  return { title: story.title };
}

// ---------- the speed round ----------

const bestOf = (key, lang) => Math.max(0, ...unitEvidence(`${STOP_PREFIX}${key}`, lang).map((row) => row.score ?? 0));

function speedPage(page, { unit, plan, key }) {
  const lang = learning();
  const known = unitEntries(plan, unit.id).filter((entry) => !unitState(entry.unit, { lang }).isNew);
  const title = t("study.learn.kindSpeed");
  if (known.length < SPEED_LEAST) {
    frame(page, title, el("p", { class: "lx-stop-lead" }, t("study.stop.speedTooFew", { least: SPEED_LEAST })), backToLearn());
    return { title };
  }
  const area = el("div", { class: "lx-speed" });
  const start = () => {
    let score = 0;
    let left = SPEED_SECONDS;
    const clock = el("span", { class: "lx-speed-clock", "aria-live": "off" }, String(left));
    const counter = el("span", { class: "lx-speed-score" }, t("study.stop.speedSoFar", { score }));
    const board = el("div", { class: "lx-speed-board" });
    const ask = () => {
      const entry = known[Math.floor(Math.random() * known.length)];
      const others = shuffle(known.filter((one) => one.means !== entry.means)).slice(0, 3);
      const options = shuffle([entry, ...others]);
      board.replaceChildren(
        el("p", { lang, class: "lx-speed-word" }, entry.text),
        el(
          "div",
          { class: "lx-speed-options" },
          ...options.map((option) =>
            el("button", {
              type: "button",
              part: "choice",
              onclick: (event) => {
                if (option === entry) {
                  score++;
                  counter.textContent = t("study.stop.speedSoFar", { score });
                  ask();
                } else {
                  event.currentTarget.setAttribute("data-state", "wrong");
                  setTimeout(ask, 350);
                }
              },
            }, option.means),
          ),
        ),
      );
    };
    area.replaceChildren(el("div", { class: "lx-speed-top" }, clock, counter), board);
    ask();
    const timer = setInterval(() => {
      left--;
      clock.textContent = String(left);
      if (left > 0 && page.isConnected) return;
      clearInterval(timer);
      if (!page.isConnected) return;
      const best = bestOf(key, lang);
      finishStop(key, { activity: "speed", score: Math.max(1, score) });
      area.replaceChildren(
        el("p", { class: "lx-stop-score" }, t("study.stop.speedDone", { score })),
        el("p", { class: "lx-stop-lead" }, score > best ? t("study.stop.speedBest") : t("study.stop.speedToBeat", { best })),
        ui.button(t("study.stop.speedAgain"), { variant: "gray", block: true, onclick: start }),
        backToLearn(),
      );
    }, 1000);
  };
  const best = bestOf(key, lang);
  area.replaceChildren(
    el("p", { class: "lx-stop-lead" }, t("study.stop.speedLead", { seconds: SPEED_SECONDS })),
    ...(best ? [el("p", { class: "lx-stop-lead" }, t("study.stop.speedToBeat", { best }))] : []),
    ui.button(t("study.stop.speedStart"), { variant: "go", block: true, onclick: start }),
  );
  frame(page, title, area);
  return { title };
}

// ---------- the speaking task ----------

function speakingPage(page, { unit, task, key }) {
  const lang = learning();
  const title = t("study.learn.kindSpeaking");
  const checklist = el("ul", { class: "lx-say-parts" }, ...task.parts.map((part) => el("li", { "data-state": "open" }, icon("check"), el("span", {}, part.says))));
  const field = el("textarea", { class: "lx-say-field", rows: "3", lang, autocorrect: "off", spellcheck: "false", autocapitalize: "sentences", "aria-label": t("study.stop.sayWrite"), placeholder: t("study.stop.sayPlaceholder") });
  const heard = el("p", { class: "lx-say-heard", hidden: true });
  const result = el("div", { class: "lx-say-result" });
  const check = (text) => {
    const said = partsSaid(task, text, lang);
    [...checklist.children].forEach((li, i) => li.setAttribute("data-state", said[i] ? "said" : "missing"));
    if (said.every(Boolean)) {
      finishStop(key, { activity: "speaking" });
      result.replaceChildren(el("p", { class: "lx-stop-score" }, t("study.stop.sayAll")), el("p", { class: "lx-stop-lead" }, t("study.stop.sayModel")), el("p", { lang, class: "lx-say-model" }, task.model.text), backToLearn());
    } else result.replaceChildren(el("p", { class: "lx-stop-lead" }, t("study.stop.sayMissing")), el("p", { class: "lx-stop-lead" }, t("study.stop.sayModel")), el("p", { lang, class: "lx-say-model" }, task.model.text));
  };
  const write = el("div", { class: "lx-say-write", hidden: true }, field, ui.button(t("study.stop.sayCheck"), { variant: "go", block: true, onclick: () => check(field.value) }));
  let listening = null;
  const speak = ui.button(t("study.stop.saySpeak"), {
    variant: "go",
    block: true,
    icon: "mic",
    onclick: async () => {
      if (listening) return listening.stop();
      heard.hidden = true;
      try {
        listening = listen({ engine: "browser", lang: languageCode(lang), onState: () => {} });
        speak.lastChild.textContent = t("study.stop.sayStop");
        const out = await listening.done;
        heard.hidden = false;
        heard.textContent = t("study.stop.sayHeard", { text: out.heard });
        check(out.heard);
      } catch {
        heard.hidden = false;
        heard.textContent = t("study.stop.sayNoSpeech");
        write.hidden = false;
      } finally {
        listening = null;
        speak.lastChild.textContent = t("study.stop.saySpeak");
      }
    },
  });
  const cant = el("button", { type: "button", class: "lx-say-cant", onclick: () => ((write.hidden = false), field.focus()) }, t("study.stop.sayCant"));
  const canSpeak = navigator.onLine && Boolean(globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition);
  frame(page, title, el("p", { class: "lx-stop-lead" }, task.prompt), el("p", { class: "lx-stop-lead" }, t("study.stop.sayParts")), checklist, canSpeak ? speak : null, heard, canSpeak ? cant : null, write, result);
  if (!canSpeak) write.hidden = false;
  return { title };
}

// ---------- the unit test ----------

function testPage(page, { unit, plan, key }) {
  const lang = learning();
  const title = t("study.stop.testTitle", { title: unit.title });
  const entries = unitEntries(plan, unit.id);
  const items = shuffle(entries).slice(0, TEST_QUESTIONS);
  const pass = testPassMark(items.length);
  const area = el("div", { class: "lx-test" });
  let at = 0;
  let right = 0;
  const missed = [];
  const askNext = () => {
    if (at >= items.length) return finish();
    const entry = items[at];
    const field = el("input", { type: "text", lang, class: "lx-test-field", autocapitalize: "off", autocorrect: "off", autocomplete: "off", spellcheck: "false", "aria-label": t("study.stop.testType") });
    const submit = () => {
      // Any of the unit's words or phrases with the same English is right (come stai? and come sta? are both "how are you?"), and so is a
      // verb form with its subject said (io sono for sono): study/subjects.js.
      const ways = (one) => [one.text, ...wordSubjectVariants(one.text, one.means, { lang, items: ITEMS, lemma: one.unit.startsWith("w:") ? one.unit.slice(2) : null })];
      const ok = entries.filter((one) => one.means === entry.means).flatMap(ways).some((text) => typedMatches(field.value, text, lang));
      record([{ concept: entry.unit, outcome: ok ? "right" : "wrong", activity: "type-word", ...TESTS["type-word"], ...(ok ? {} : { said: field.value.slice(0, 300) }) }]);
      if (ok) right++;
      else missed.push(entry);
      at++;
      askNext();
    };
    field.addEventListener("keydown", (event) => event.key === "Enter" && submit());
    area.replaceChildren(
      el("p", { class: "lx-test-count" }, t("study.stop.testCount", { n: at + 1, total: items.length })),
      el("p", { class: "lx-test-means" }, entry.means),
      field,
      ui.button(t("study.stop.testCheck"), { variant: "go", block: true, onclick: submit }),
    );
    field.focus();
  };
  const finish = () => {
    const passed = right >= pass;
    if (passed) finishStop(`test:${unit.id}`, { activity: "unit-test", score: right });
    area.replaceChildren(
      el("p", { class: "lx-stop-score" }, t("study.stop.testScore", { right, total: items.length })),
      el("p", { class: "lx-stop-lead" }, passed ? t("study.stop.testPassed", { cando: unit.canDo }) : t("study.stop.testFailed", { pass })),
      ...(missed.length ? [el("ul", { class: "lx-test-missed" }, ...missed.map((entry) => el("li", {}, el("b", { lang }, entry.text), " · ", entry.means)))] : []),
      ...(passed ? [] : [ui.button(t("study.stop.testAgain"), { variant: "gray", block: true, onclick: () => testPage(page, { unit, plan, key }) })]),
      backToLearn(),
    );
  };
  area.replaceChildren(
    el("p", { class: "lx-stop-lead" }, t("study.stop.testLead", { total: items.length, pass })),
    ui.button(t("study.stop.testStart"), { variant: "go", block: true, onclick: askNext }),
  );
  frame(page, title, area);
  return { title };
}

// ---------- the page ----------

/** Draws a stop's page (kind: story, speed, speaking or test; unitId: its unit); null when there's no such stop here. */
export function stopPage(page, kind, unitId) {
  const now = courseNow();
  const unit = now?.course.plan.units.find((one) => one.id === unitId);
  const stop = unit?.path.find((one) => stopKind(one) === kind);
  if (!stop) return null;
  const key = stopKey(unit, stop);
  const [packId, contentId] = typeof stop[kind] === "string" ? stop[kind].split("/") : [];
  const plan = now.course.plan;
  if (kind === "story") return storyPage(page, { unit, story: now.packs[packId]?.stories?.find((one) => one.id === contentId), key });
  if (kind === "speaking") return speakingPage(page, { unit, task: now.packs[packId]?.tasks?.find((one) => one.id === contentId), key });
  if (kind === "speed") return speedPage(page, { unit, plan, key });
  if (kind === "test") return testPage(page, { unit, plan, key });
  return null;
}

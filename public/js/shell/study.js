// The Learn tab: the course's map (study/learn-page.js) and the pages under it: a unit's stops (#study/stop/<unit>/<stop>), a lesson on the path
// (#study/path/<id>), what's next once every lesson is done (#study/more-lessons). Sessions open over the page (#study/session/<mode>/<arg>).
// What Lexicommons' Study tab had besides (each game by itself, Choose the games, topics, your packs) is parked: parked/more-ways and
// parked/packs-and-explore.

import * as ui from "../lx/ui.js";
import { el } from "../lx/ui.js";
import { t } from "../lx/i18n.js";
import { MORE_LESSONS, lessonsSkippedBy, markLessonsDone, studyOverview } from "../study/plan.js";
import { pathPageTake } from "../study/path-page.js";
import { learnPage } from "../study/learn-page.js";
import { stopPage } from "../study/stop-page.js";
import { onCourseChange } from "../study/course.js";
import { setPlace } from "../study/path-place.js";
import * as packs from "../study/packs.js";
import { learning, learningName } from "../study/learning.js";

const { lessonsComing, onPacksChange } = packs;
const go = (hash) => () => (location.hash = hash);
const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

/**
 * The Learn tab while this device has no course yet: a first visit, its course still on its way (study/course.js), or given up offline. The map
 * takes its place the moment the course is here (renderStudy).
 */
function waitingPage(page) {
  const coming = lessonsComing();
  page.replaceChildren(ui.emptyState(coming ? t("study.learn.coming") : t("study.learn.notHere"), { pose: coming ? "idle" : "box" }));
  return t("study.learn.title");
}

// The path as a page of penmanship (study/path-page.js).
function pathPage(page, open = null) {
  return pathPageTake(page, { moreLessons: MORE_LESSONS, open });
}

// Going to a lesson further on: what about the ones you'd be skipping? Yes puts them in what you know; no adds only what you actually do.
export function startLesson(lesson) {
  const go = () => (location.hash = `#study/session/lesson/${encodeURIComponent(lesson.id)}`);
  const skipped = lessonsSkippedBy(lesson.id);
  if (!skipped.length) return go();
  const layer = ui.sheetLayer({ label: "The lessons you're skipping" });
  const n = skipped.length;
  const leave = (mark) => {
    if (mark) markLessonsDone(skipped);
    setPlace(learning(), lesson.id);
    layer.lxClose?.({ animate: false });
    go();
  };
  layer.lxBody.append(
    el(
      "div",
      { class: "lx-stack" },
      el("h2", { class: "lx-sheet-title" }, `Mark the ${plural(n, "lesson")} you skipped as done?`),
      el("p", { class: "lx-small lx-muted" }, `Yes, and Practice asks about ${n === 1 ? "its" : "their"} words as things you know.`),
      ui.button("Yes, mark them done", { variant: "go", size: "lg", block: true, onclick: () => leave(true) }),
      ui.button("No, just this lesson", { variant: "gray", size: "lg", block: true, onclick: () => leave(false) }),
    ),
  );
  layer.lxOpen();
}

// Where a language's lessons run out: you keep what you learned, and Practice goes on with it.
function moreLessonsPage(page) {
  const name = learningName();
  const { writtenEnd: atEnd, practice } = studyOverview();
  page.replaceChildren(
    el("div", { class: "lx-more-lessons" }, ui.character({ state: "present", size: 72, hidden: true }), ui.pageTitle(atEnd ? `You've done every ${name} lesson here` : `More ${name} lessons`)),
    ...(atEnd && practice ? [ui.pinnedActions([ui.button("Practice", { variant: "go", size: "lg", block: true, onclick: go("#study/session/practice") })])] : []),
  );
  return "What's next";
}

/** Renders the Learn tab (or a page under it) into `page`; returns { title, back }. */
export function renderStudy(page, rest, params = {}) {
  const toLearn = { href: "#study", label: t("study.learn.title") };
  // A unit's story, speed round, speaking task or unit test (study/stop-page.js).
  if (rest[0] === "stop" && rest[1] && rest[2]) {
    const stop = stopPage(page, rest[1], decodeURIComponent(rest[2]));
    if (stop) return { title: stop.title, back: toLearn };
  }
  // Opened from the path's foot (?from=path), its way back is the path, where you were.
  if (rest[0] === "more-lessons") return { title: moreLessonsPage(page), back: params.from === "path" ? { href: "#study/path", label: "Where you are" } : toLearn, refresh: () => moreLessonsPage(page) };
  // A lesson's address opens the path with its bubble open: a lesson has no page of its own.
  if (rest[0] === "path" && rest[1]) {
    const view = pathPage(page, decodeURIComponent(rest.slice(1).join("/")));
    return { title: view.title, ready: view.ready, place: view.place, hide: view.leave, dispose: view.dispose, back: toLearn };
  }
  // The tab itself, and any address it no longer has: the map (study/learn-page.js).
  let view = learnPage(page);
  if (view) return { title: view.title, dispose: () => view.dispose?.(), refresh: () => (view = learnPage(page) ?? view) };
  const title = waitingPage(page);
  const look = () => {
    if (!page.isConnected) return;
    const learn = learnPage(page);
    if (!learn) return void waitingPage(page);
    stop();
    view = learn;
  };
  const stops = [onCourseChange((lang) => lang === learning() && look()), onPacksChange(look), packs.onLessonsComing(look)];
  const stop = () => stops.splice(0).forEach((off) => off?.());
  return { title, dispose: () => (stop(), view?.dispose?.()), refresh: look };
}

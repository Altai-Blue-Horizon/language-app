// Cut out of public/js/shell/settings.js on 18 Dec 2026 (Rafael: the switch to Map, Vocabulary and Statistics): the old learning engine's
// Study settings (session size, practice, remembering, placement) and the streak's value. Kept as they were; they need the old engine
// (parked/old-tabs) and its settings (study/settings.js, session-size.js) to come back.

// The streak in Study's list (shell/settings.js).
function streakValue() {
  const s = streakNow();
  return s.state === "paused" ? "Paused" : s.days === 1 ? "1 day" : `${s.days} days`;
}

// Its own message, right under it (an Undo for UNDO_FOR, where the press was: at the page's end it fell under a 320 × 568 phone's tab bar).
function placementGroup() {
  if (!courseHere()) return null;
  const msg = message();
  const lang = contentLanguage();
  const day = (at) => new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const draw = () => {
    const placement = placementOn(lang);
    const placed = placement?.placed;
    const sub = placed ? (placed.unit ? `Last placed at unit ${placed.n}, on ${day(placed.at)}` : `Last placed past the whole course, on ${day(placed.at)}`) : placement?.taken ? `Last taken on ${day(placement.taken)}` : "About 20 questions";
    const rows = [ui.listRow({ icon: "target", title: "Find your level", sub, href: "#study/session/placement/again?from=settings" })];
    if (placed)
      rows.push(
        ui.listRow({
          icon: "refresh",
          title: "Start from the beginning",
          sub: "The path goes back to lesson 1. Your answers stay.",
          onclick: () => {
            const before = clearPlacement(lang);
            redraw();
            const undo = ui.button("Undo", {
              variant: "fade",
              size: "sm",
              onclick: () => {
                undoPlacement(before, lang);
                redraw();
                msg.say("Your place is back", "right");
              },
            });
            msg.say("Back at the beginning. Your answers stay.", "right");
            msg.append(" ", undo);
            setTimeout(() => undo.remove(), UNDO_FOR);
          },
        }),
      );
    // "Again" only once it's been taken; before that, what it does.
    const note = placement?.taken ? "Taking it again can move you up or down. Lessons you've done stay done." : "Places you on the path. Lessons you've done stay done.";
    return ui.group("Your place on the path", rows, note);
  };
  let group = draw();
  const redraw = () => {
    const next = draw();
    group.replaceWith(next);
    group = next;
  };
  return [group, msg];
}

function studyMenu(page) {
  const s = getStudySettings();
  const msg = message();
  page.replaceChildren(
    ui.pageTitle("Study"),
    ...(placementGroup() ?? []),
    // The 6 Nov audit: Quick session's row went with its entry (More ways), Streak's page opens from Home's streak; resetting is this page's.
    ui.group(null, [
      ui.listRow({ title: t("settings.size.title"), value: sizeName(s.session.size), href: "#settings/study/size" }),
      ui.listRow({ title: "Practice", href: "#settings/study/practice" }),
      ui.listRow({ title: "Remembering", value: describeMemory(s), href: "#settings/study/memory" }),
    ]),
    ui.group(null, [
      twoStepRow({
        title: "Reset study settings",
        confirm: "Press again to reset them",
        action: async () => {
          resetStudySettings({ everywhere: true });
          msg.say("Study settings are back to the defaults", "right");
          studyMenu(page);
        },
      }),
    ]),
    msg,
  );
  return { title: "Study" };
}

const STRENGTHS = [
  ["read", "Reading", "Understand it written"],
  ["hear", "Hearing", "Understand it spoken"],
  ["write", "Writing", "Type it yourself"],
  ["say", "Speaking", "Say it yourself"],
];
const TARGETS = [
  [0.85, "85%"],
  [0.9, "90%"],
  [0.95, "95%"],
];

function describeMemory(s) {
  const on = STRENGTHS.filter(([id]) => s.memory.train[id]).map(([, name]) => name.toLowerCase());
  const target = `${Math.round(s.memory.target * 100)}%`;
  return on.length === STRENGTHS.length ? target : `${on.join(", ").replace(/^./, (c) => c.toUpperCase())} · ${target}`;
}

function memorySettings(page, back) {
  const s = getStudySettings();
  const msg = message();
  // Each its name alone: what they mean is under How this works, on this page.
  const train = STRENGTHS.map(([id, title]) =>
    ui.switchRow({
      title,
      checked: s.memory.train[id],
      onchange: (checked, input) => {
        const now = getStudySettings().memory.train;
        if (!checked && !STRENGTHS.some(([other]) => other !== id && now[other])) {
          input.checked = true;
          msg.say("Train at least one of them.", "wrong");
          return;
        }
        setStudySetting(`memory.train.${id}`, checked);
      },
    }),
  );
  page.replaceChildren(
    ui.pageTitle("Remembering"),
    // What you train: the choice's own name, as a choice's title (no heading over a group).
    el("section", { class: "lx-group", "aria-label": "What you train" }, el("p", { class: "lx-choice-title" }, "What you train"), el("ul", { part: "list" }, train)),
    ui.group(null, [
      ui.choiceRow({
        title: "Bring things back at",
        options: TARGETS,
        value: s.memory.target,
        onchange: (value) => setStudySetting("memory.target", value),
      }),
      wordsRow(
        "How this works",
        "Reading is understanding it written; hearing, understanding it spoken; writing, typing it yourself; speaking, saying it yourself.",
        "For everything you study, the app predicts how likely you are to recall it now, and brings it back before that drops below your target.",
        "Higher means more reviews and fresher memories; lower, fewer reviews. 90% is the usual.",
        "Something you don't train never comes up as due and doesn't hold back a word's tier. Each counts only what really tests it: typing it from memory counts for writing, choosing it from tiles counts for nothing.",
      ),
    ]),
    msg,
  );
  return { title: "Remembering", back };
}

// How long one session is, in Learn and in Practice (study/session-size.js; Rafael, 13 Dec 2026): the three sizes as a choice, the standard
// one recommended, and how the app decides a session's new things.
const SIZE_NAMES = { standard: () => t("settings.size.standard"), medium: () => t("settings.size.medium"), big: () => t("settings.size.big") };
const sizeName = (id) => (SIZE_NAMES[id] ?? SIZE_NAMES[DEFAULT_SIZE])();
function sizeSettings(page, back) {
  const s = getStudySettings();
  const rows = Object.entries(SIZES).map(([id, size]) =>
    ui.radioRow({
      title: sizeName(id),
      sub: [t("settings.size.questions", { count: size.questions, minutes: minutesFor(size.questions) }), id === DEFAULT_SIZE ? t("settings.size.recommended") : null].filter(Boolean).join(" · "),
      name: "session-size",
      value: id,
      checked: s.session.size === id,
      onchange: (value) => setStudySetting("session.size", value),
    }),
  );
  const choice = ui.group(null, rows, t("settings.size.how"));
  choice.classList.add("lx-choice-cards");
  page.replaceChildren(ui.pageTitle(t("settings.size.title"), t("settings.size.sub")), choice);
  return { title: t("settings.size.title"), back };
}

function practiceSettings(page, back) {
  const s = getStudySettings();
  page.replaceChildren(
    ui.pageTitle("Practice"),
    ui.group(null, [
      ui.choiceRow({
        title: "Practices before a new lesson",
        options: [[2, "2"], [3, "3"], [5, "5"]],
        value: s.practice.suggestEvery,
        onchange: (value) => setStudySetting("practice.suggestEvery", value),
      }),
    ]),
  );
  return { title: "Practice", back };
}

// ---------- Your AI ----------

// ---------- Sync ----------

/** Sync across devices: when your progress last went to your account's own copy, Sync now, and what's kept there. */

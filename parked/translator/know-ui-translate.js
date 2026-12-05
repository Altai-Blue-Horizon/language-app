// The Translate page's builders, taken out of public/js/know/ui.js (parked 4 Dec 2026).

/**
 * Translate's field: what you type (it grows with a phrase), a clear button once there's text, and which way it goes.
 * One field for Home's box and the Translate page, so the keyboard never drops between them. left, right: { code,
 * name }; both: either way. onInput(value, { now }); onWay(); onClear(); form.lxSetWay({ left, right, both }) in place. mic: a
 * microphone button for dictation (ui.micButton, compact), which keeps the field's focus like the others.
 */
export function translateField({ left, right, both = true, value = "", onInput, onWay, onClear, onFocus, onSwap, onLabel, mic = null }) {
  const label = (one) => (one.both ? t("know.translateOr", { left: one.left.name, right: one.right.name }) : t("know.translateFromTo", { from: one.left.name, to: one.right.name }));
  const input = el("textarea", {
    part: "text-field",
    rows: 1,
    placeholder: t("know.translate"),
    "aria-label": label({ left, right, both }),
    autocomplete: "off",
    autocapitalize: "off",
    autocorrect: "off",
    spellcheck: "false",
    enterkeyhint: "search",
    maxlength: 400,
    dir: "auto",
  });
  input.value = value;
  const fromLabel = el("button", { class: "lx-tr-lang", type: "button", onclick: () => onLabel?.(), onmousedown: (event) => event.preventDefault() });
  const form = el("form", { part: "translate-field", role: "search" }, symbol("translate", { size: 28 }), fromLabel, input);
  // Grows with what's typed: the browser's own sizing where it has it, else measured.
  const measures = !globalThis.CSS?.supports?.("field-sizing", "content");
  const grow = () => {
    if (!measures) return;
    input.style.setProperty("height", "auto");
    input.style.setProperty("height", `${input.scrollHeight + 2}px`);
  };
  const hasText = () => form.toggleAttribute("data-has-text", Boolean(input.value));
  input.addEventListener("input", () => {
    hasText();
    grow();
    onInput?.(input.value, { now: false });
  });
  input.addEventListener("focus", () => onFocus?.());
  // Enter runs it now and puts the keyboard away, to read the answer: a line never breaks.
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    form.requestSubmit();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onInput?.(input.value, { now: true });
    input.blur();
  });
  // A press on these keeps the field's focus, and with it the keyboard.
  const keepFocus = (button) => (button.addEventListener("mousedown", (event) => event.preventDefault()), button);
  const clear = keepFocus(el("button", { part: "translate-clear", type: "button", "aria-label": t("know.clear"), title: t("know.clear2"), onclick: () => onClear?.() }, icon("cross")));
  const way = keepFocus(el("button", { part: "translate-direction", type: "button", onclick: () => onWay?.() }));
  const wayFlags = ui.steadyFlags([left.code, right.code]);
  form.lxSetWay = ({ left, right, both }) => {
    input.setAttribute("aria-label", label({ left, right, both }));
    way.setAttribute("aria-label", `${both ? t("know.eitherWayAnd", { left: left.name, right: right.name }) : `${left.name} to ${right.name}`}. Change which way`);
    // A learner's own language's mark is its letters already: no code beside it.
    const code = (lang) => (LANGUAGES[lang]?.own ? null : el("span", {}, lang.toUpperCase()));
    way.replaceChildren(...[wayFlags(left.code), code(left.code), icon(both ? "moved" : "chevron"), wayFlags(right.code), code(right.code)].filter(Boolean)); // a language with no flag has none
  };
  form.lxSetWay({ left, right, both });
  form.lxSetValue = (text) => {
    input.value = text;
    hasText();
    grow();
  };
  form.lxInput = input;
  if (mic) keepFocus(mic);
  form.append(el("div", { class: "lx-tr-controls" }, clear, way, mic));
  // Take c: which language is above, and the swap in a bite out of the box's foot.
  // The same flag elements each time (ui.steadyFlags): a change of language never draws one blank.
  const fromFlags = ui.steadyFlags([left.code, right.code]);
  form.lxSetFrom = (ends) => fromLabel.replaceChildren(...ends.flatMap((end, i) => [i ? " or " : "", fromFlags(end.code), end.name]).filter((part) => part !== null));
  const swap = keepFocus(el("button", { class: "lx-tr-swap", type: "button", "aria-label": t("know.translateTheOtherWay"), title: t("know.translateTheOtherWay2"), onclick: () => onSwap?.() }, SYMBOL_NAMES.includes("swap") ? symbol("swap", { size: 22 }) : icon("moved")));
  form.lxFlip = (on) => swap.toggleAttribute("data-flip", on);
  form.append(swap);
  edge(form, "hinge");
  const said = el("div", { class: "lx-tr-box-speak" });
  form.append(said);
  form.lxSetSpeak = (node) => said.replaceChildren(...(node ? [node] : []));
  hasText();
  return form;
}

/**
 * What Translate found: a word, or a whole sentence (variant sentence), in its language; what it means; where it's
 * from; and a button to hear it (speak, as ui.speakButton takes it). about: what typed word it's a reading of ("for loopt").
 */
export function translateResult({ text, meaning, from, lang, speak, variant, about, onPick, current = false }) {
  const hear = speak ? ui.speakButton(speak, { label: t("know.hear", { text }) }) : null;
  const inside = [about ? el("span", { class: "lx-tr-from" }, about) : null, el("span", { class: "lx-tr-said", lang }, text), meaning ? el("span", { class: "lx-tr-meaning" }, meaning) : null, from ? el("span", { class: "lx-tr-from" }, from) : null];
  return el(
    "div",
    { part: "translate-result", variant, "data-current": current ? "" : undefined },
    onPick ? el("button", { class: "lx-tr-text lx-tr-pick", type: "button", onclick: onPick }, inside) : el("div", { class: "lx-tr-text" }, inside),
    current ? icon("check") : null,
    hear,
  );
}

/**
 * Translate's best guess, what the page says first, large (part translate-result, state best). toEnglish: the big line is
 * the English and the small one the language; otherwise the big one is the language. said, meaning: each side, either
 * one a list of nodes. rough: labeled a word-by-word guess. speak: hears the big line; speakSaid: hears the language when
 * it's the small line. notFound: words it didn't find.
 */
export function translateBest({ variant, said, meaning, toEnglish, lang, rough = false, from, speak, speakSaid, speakLabel, notFound = [] }) {
  const saidNode = said ? el("span", { class: "lx-tr-said", lang, dir: "auto" }, said) : null;
  const meaningNode = meaning ? el("span", { class: "lx-tr-meaning" }, meaning) : null;
  const [big, small] = toEnglish ? [meaningNode, saidNode] : [saidNode, meaningNode];
  const hear = speak ? ui.speakButton(speak, { label: speakLabel ?? t("know.hearIt") }) : null;
  const hearSaid = speakSaid ? ui.speakButton(speakSaid, { label: t("know.hearItInTheLanguage") }) : null;
  // The answer is the largest thing here: a word very large, a sentence large, a long one still the largest.
  const length = (big?.textContent ?? "").length;
  return el(
    "div",
    { part: "translate-result", variant, state: "best", "data-way": toEnglish ? "to-english" : "from-english", "data-len": length <= 12 ? "word" : length <= 64 ? "line" : "long" },
    rough ? el("p", { class: "lx-tr-rough" }, t("know.roughGuessWordByWord")) : null,
    el("div", { class: "lx-tr-line" }, el("div", { class: "lx-tr-big" }, big), hear),
    small ? el("div", { class: "lx-tr-line" }, el("div", { class: "lx-tr-small" }, small), hearSaid) : null,
    notFound.length ? el("p", { class: "lx-tr-notfound" }, t("know.notFound", { words: formatList(notFound, { type: "unit", style: "short" }) })) : null,
    from ? el("span", { class: "lx-tr-from" }, from) : null,
  );
}

/**
 * A word spelled the same in two languages that's two different words: both readings, plainly (part translate-result, state
 * best, variant two). readings: [{ label, said | meaning, lang, from, speak, speakLabel }].
 */
export function translateTwo({ readings }) {
  return el(
    "div",
    { part: "translate-result", variant: "two", state: "best", "data-len": "line" },
    ...readings.map(({ label, said, meaning, lang, from, speak, speakLabel }) =>
      el(
        "div",
        { class: "lx-tr-reading" },
        el("p", { class: "lx-tr-rough" }, label),
        el("div", { class: "lx-tr-line" }, el("div", { class: "lx-tr-big" }, said ? el("span", { class: "lx-tr-said", lang }, said) : el("span", { class: "lx-tr-meaning" }, meaning)), speak ? ui.speakButton(speak, { label: speakLabel ?? t("know.hearIt") }) : null),
        from ? el("span", { class: "lx-tr-from" }, from) : null,
      ),
    ),
  );
}

/**
 * Take b: the bar on Translate's page, the tab bar's shape and bubble: the two languages, with the bubble on the one you're typing from (over both while it could be
 * either), and speaking as its third place. onPick(code). node.lxFrom(code | null) moves the bubble; node.lxHold(mic) takes the microphone.
 */
export function translateBar({ ends, onPick }) {
  let pair = ends;
  const makeTab = (end, at) => {
    const tab = el("button", { class: "lx-way-tab", type: "button", "data-at": at, "data-code": end.code, "aria-pressed": "false", "aria-label": end.name, title: end.name, "data-noflag": ui.languageFlag(end.code) ? undefined : "", onclick: () => onPick(end.code) }, ui.languageFlag(end.code), el("span", {}, end.name));
    tab.addEventListener("mousedown", (event) => event.preventDefault());
    return tab;
  };
  let tabs = ends.map(makeTab);
  const all = el("span", { class: "lx-way-all" });
  const bubble = el("span", { class: "lx-way-bubble", "aria-hidden": "true" });
  const lensItems = (list) => list.map((end) => el("span", { class: "lx-way-lens-item", "data-noflag": ui.languageFlag(end.code) ? undefined : "" }, ui.languageFlag(end.code), el("span", {}, end.name)));
  const lens = el("span", { class: "lx-way-lens", "aria-hidden": "true" }, lensItems(ends));
  // Which way it's going: an arrow between them, away from the language you're typing. Gone while it could be either.
  const arrow = el("span", { class: "lx-way-arrow", "aria-hidden": "true" }, icon("chevron"));
  const node = el("div", { class: "lx-way-bar", role: "group", "aria-label": t("know.theLanguageYoureTyping") }, bubble, all, tabs, lens, arrow);
  const moves = ui.tabLens(node, bubble, lens);
  // The way it was last said: said again (Translate opening, a redraw), nothing moves, and nothing is measured (it forced a layout of the
  // whole page as Translate opened). The bar's own observer places the bubble once it has a size.
  const UNSAID = Symbol("unsaid");
  let shownFrom = UNSAID;
  node.lxFrom = (code) => {
    if (code === shownFrom) return;
    shownFrom = code;
    for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.code === code));
    moves.to(tabs.find((tab) => tab.dataset.code === code) ?? all);
    if (code) node.setAttribute("data-from", code === pair[0].code ? "0" : "1");
    else node.removeAttribute("data-from");
  };
  node.lxSetEnds = (next) => {
    pair = next;
    shownFrom = UNSAID;
    const made = next.map(makeTab);
    tabs.forEach((tab, i) => tab.replaceWith(made[i]));
    tabs = made;
    lens.replaceChildren(...lensItems(next));
  };
  return node;
}

/**
 * Translate listening: what you've said is on its way to the answer's place, so that's where listening shows, large. node.lxSay(words): the line under it.
 * node.lxState and node.lxLevel as the microphone's, so they can be driven together.
 */
export function translateListening() {
  const BARS = 34;
  const levels = new Array(BARS).fill(0);
  const bars = Array.from({ length: BARS }, () => el("i"));
  const line = el("p", { class: "lx-tr-listening-line" });
  const node = el("div", { class: "lx-tr-listening", role: "status" }, el("h2", {}, t("know.listening")), line, el("div", { class: "lx-tr-listening-bars", "aria-hidden": "true" }, bars));
  const draw = () => bars.forEach((bar, i) => bar.style.setProperty("--h", levels[i].toFixed(3)));
  let last = 0;
  node.lxSay = (words) => (line.textContent = words ?? "");
  node.lxLevel = (level) => {
    const value = Math.max(0, Math.min(1, level));
    const now = performance.now();
    if (now - last >= 50) {
      levels.shift();
      levels.push(value);
      last = now;
    } else levels[BARS - 1] = Math.max(levels[BARS - 1], value);
    draw();
  };
  node.lxReset = () => {
    levels.fill(0);
    draw();
  };
  return node;
}

/** Take d: more on what you asked, a press away: a clean symbol and one word for each. items: [{ symbol, word, label, onclick }]. */
/** The one wide button under an answer: a symbol, a word, and how many, when there's a count (part translate-more, data-wide). */
export function translateWide({ symbol: name, icon: iconName, word, count, onclick }) {
  return el(
    "button",
    { part: "translate-more", "data-wide": "", type: "button", onclick, onmousedown: (event) => event.preventDefault() },
    name ? symbol(name, { size: 26 }) : icon(iconName),
    el("span", {}, word),
    count ? el("span", { class: "lx-tr-count" }, String(count)) : null,
  );
}

/** A pack that has what you typed, to add (part translate-pack): its name, whose it is, one of its sentences. add: its button. */
export function translatePack({ name, by, add, line, means, lang }) {
  return el(
    "div",
    { part: "translate-pack" },
    el("div", { class: "lx-tr-pack-top" }, el("div", {}, el("p", { class: "lx-tr-pack-name" }, name), el("p", { class: "lx-tr-pack-by" }, by)), add),
    line ? el("p", { class: "lx-tr-pack-line", lang }, line) : null,
    means ? el("p", { class: "lx-tr-pack-means" }, means) : null,
  );
}

/** A quiet line over that button, saying why the answer is what it is, with how far along when something's on its way. */
export function translateStatus({ words, share = null }) {
  return el("div", { class: "lx-tr-status", role: "status" }, el("p", {}, words), share === null ? null : ui.downloadBar({ label: words, share, tinta: false }));
}

/**
 * Translate's next best guesses behind one tap (part translate-guesses): count of them on the button, the list drawn
 * when it's opened. rows(): the guesses, made when asked. open: starts open; onToggle(open).
 */
export function translateGuesses({ count, rows, open = false, onToggle }) {
  const list = el("div", { class: "lx-tr-guess-list" });
  const button = el("button", { type: "button", class: "lx-tr-guess-toggle", "aria-expanded": "false" }, el("span", {}, t("know.more", { count })), icon("chevron"));
  const node = el("div", { part: "translate-guesses" }, button, list);
  const set = (on) => {
    button.setAttribute("aria-expanded", String(on));
    node.toggleAttribute("data-open", on);
    if (on) {
      if (!list.children.length) list.append(...rows());
    } else list.replaceChildren();
  };
  button.addEventListener("click", () => {
    const on = !node.hasAttribute("data-open");
    set(on);
    onToggle?.(on);
  });
  if (open) set(true);
  return node;
}

/**
 * One of Translate's main words (part translate-word): the word (a study card's way: ui.wordLabel), what it means, its
 * sentences, and More for the rest. rows: the sentence rows shown first; rest: () => the others, made when asked.
 */
export function translateWord({ word, lang, meaning, rows = [], rest = null, restCount = 0 }) {
  const list = el("div", { class: "lx-tr-word-rows" }, ...rows);
  const more = rest && restCount
    ? el("button", { type: "button", class: "lx-tr-word-more", onclick: () => {
        list.append(...rest());
        more.remove();
      } }, t("know.more2", { count: restCount }))
    : null;
  return el("div", { part: "translate-word" }, el("p", { class: "lx-tr-word-head" }, el("span", { class: "lx-tr-word-name", lang }, ui.wordLabel(word, lang)), meaning ? el("span", { class: "lx-tr-word-meaning" }, meaning) : null), list, more);
}


// Cut out of public/js/shell/welcome.js on 18 Dec 2026 (the switch): the first run's second question, Find your level, which started the old
// engine's placement (study/placement.js). It was asked, for a language with a full course, after the language was picked.

/**
 * The first run's second question, for a language with a full course: whether you know some of it already. new (lesson 1), few, by or talk
 * (where Find your level starts: study/placement.js STARTS). { find: the line under the question, list } as ask() takes them.
 */
function placementChoices(onPick) {
  const row = (start, title, sub) => {
    const item = ui.listRow({ title, sub, onclick: () => onPick(start) });
    item.firstElementChild?.setAttribute("data-start", start);
    return item;
  };
  return {
    find: el("p", { class: "lx-muted lx-welcome-lead" }, t("welcome.placement.lead")),
    list: el(
      "ul",
      { part: "list" },
      row("new", t("welcome.placement.new"), t("welcome.placement.newSub")),
      row("few", t("welcome.placement.few")),
      row("by", t("welcome.placement.by")),
      row("talk", t("welcome.placement.talk")),
    ),
  };
}


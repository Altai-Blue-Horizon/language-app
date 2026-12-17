// Cut from public/js/lx/ui.js (17 Dec 2026): the building blocks only Explore used. They go back there, with their parts in lx/parts.js
// (language-row, language-choice, featured-pack, topic-grid, topic-tile, pack-shelf, pack-card, pack-cover).

/**
 * The languages to find packs in, the one you're learning first: [{ lang, name, sub, href, selected }], each with its
 * flag beside its name. A choice with onclick instead of href is a button (All languages, opening the rest).
 */
export function languageRow(choices, { label = t("core.languages") } = {}) {
  return el(
    "nav",
    { part: "language-row", "aria-label": label },
    choices.map((c) =>
      el(
        c.href ? "a" : "button",
        { part: "language-choice", href: c.href, type: c.href ? undefined : "button", onclick: c.onclick, state: c.selected ? "selected" : undefined, "aria-current": c.selected ? "page" : undefined },
        el("span", { class: "lx-choice-name" }, c.lang ? languageFlag(c.lang) : null, c.name),
        c.sub ? el("span", { class: "lx-choice-sub" }, c.sub) : null,
      ),
    ),
  );
}

/**
 * One pack to start with: why (kicker), its title, a line about it, its facts (language: its language, whose flag leads
 * them), and a sentence from it (sentenceRow).
 */
export function featuredPack({ kicker, title, about, meta, language, sample, href, character: tinta = null, cover = null }) {
  return el(
    "a",
    { part: "featured-pack", href },
    // Tinta presenting the pack (present), in its top corner, its curl over the title.
    tinta,
    cover,
    el(
      "span",
      { class: "lx-feature-text" },
      kicker ? el("span", { class: "lx-feature-kicker" }, kicker) : null,
      el("h2", {}, title),
      about ? el("span", { class: "lx-feature-about" }, about) : null,
      meta ? el("span", { class: "lx-feature-meta" }, language ? languageFlag(language) : null, meta) : null,
    ),
    sample ?? null,
  );
}

/** Topics as tiles: [{ name, icon, href }]. */
export const topicGrid = (topics, { label = t("core.topics") } = {}) =>
  el("nav", { part: "topic-grid", "aria-label": label }, topics.map((t) => el("a", { part: "topic-tile", href: t.href }, icon(t.icon ?? "tag"), el("span", {}, t.name))));

/** A pack on a shelf: its title, a line about it, its facts (language · level · size · who), its flag leading them. */
export function packCard({ title, about, meta, language, href, cover = null }) {
  return el(
    "a",
    { part: "pack-card", href },
    cover,
    el("span", { class: "lx-pack-title" }, title),
    about ? el("span", { class: "lx-pack-about" }, about) : null,
    meta ? el("span", { class: "lx-pack-meta" }, language ? languageFlag(language) : null, meta) : null,
  );
}

/** Packs in a row that scrolls sideways. */
export const packShelf = (cards, { label } = {}) => el("div", { part: "pack-shelf", "aria-label": label }, cards);

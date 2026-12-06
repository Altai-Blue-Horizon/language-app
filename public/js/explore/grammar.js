// A language's grammar in Explore (lang/grammar.js; the plan is ../docs/design/grammar-as-data/README.md): the patterns every pack, weave and
// grade of the language shares, in the order to learn them, and each one's page. It reads the grammar this device has (it ships with the
// app, and the catalog brings a newer revision: study/grammar.js). Lexicommons' shared grammar on its server, with suggestions to it, likes
// and reports, is parked with the community (parked/community/public/js/explore/grammar.js). explore.js routes here:
//   #explore/grammar?lang             the grammar: its patterns in the order to learn them
//   #explore/pattern/<lang>/<id>      one pattern: its explanation, what it builds on, where it's from, and sentences of your packs that
//                                     show it
// and draws the home's row (grammarRow).

import * as ui from "../lx/ui.js";
import { el } from "../lx/ui.js";
import { t } from "../lx/i18n.js";
import { LANGUAGES, languageName } from "../lang/index.js";
import { grammarNow } from "../lang/grammar.js";
import { learning } from "../study/learning.js";
import { ITEMS, contentLanguage, sentence } from "../study/content.js";

const learnable = (code) => typeof code === "string" && code !== "en" && Object.hasOwn(LANGUAGES, code);
const grammarHref = (lang) => `#explore/grammar?lang=${encodeURIComponent(lang)}`;
const patternHref = (lang, id) => `#explore/pattern/${encodeURIComponent(lang)}/${encodeURIComponent(id)}`;
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

/**
 * The grammar's patterns in the order to learn them (as the grammar map hangs them): each under the first pattern it
 * builds on, the ones that build on none first. [{ id, depth }]
 */
export function patternOrder(patterns) {
  const ids = Object.keys(patterns);
  const children = new Map(ids.map((id) => [id, []]));
  const roots = [];
  for (const id of ids) {
    const parent = (patterns[id].after ?? []).find((other) => other !== id && children.has(other));
    if (parent) children.get(parent).push(id);
    else roots.push(id);
  }
  const out = [];
  const seen = new Set();
  const walk = (id, depth) => {
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ id, depth });
    for (const child of children.get(id)) walk(child, depth + 1);
  };
  for (const id of roots) walk(id, 0);
  for (const id of ids) walk(id, 0); // a loop (never published, but never lost)
  return out;
}

/** Where a pattern is from, in a line: who drafted it, reviewed it and accepted it, and when. */
export const sourceLine = (source = {}) =>
  [source.note?.includes(source.by) ? null : source.by, source.drafted ? `drafted ${/^(by|with) /.test(source.drafted) ? source.drafted : `by ${source.drafted}`}` : null, source.reviewed ? `reviewed: ${source.reviewed}` : null, source.accepted ? `accepted by ${source.accepted}` : null, source.at, source.note]
    .filter(Boolean)
    .join(" · ");

/** Explore home's way in: static (no fetch), so the home draws whole from the device. */
export const grammarRow = (lang) =>
  ui.group(null, [ui.listRow({ icon: "book", title: `${languageName(lang)} grammar`, href: grammarHref(lang) })]);

export function renderGrammar(page, params = {}) {
  const lang = learnable(params.lang) ? params.lang : learning();
  const grammar = grammarNow(lang);
  const title = ui.pageTitle(`${languageName(lang)} grammar`);
  if (!grammar) {
    page.replaceChildren(title, ui.emptyState(t("explore.grammar.noneHere", { language: languageName(lang) }), { pose: "shrug" }));
    return { title: "Explore", back: { href: "#explore", label: "Explore" } };
  }
  // The patterns, in the order to learn them: the page's one thing. Its revision is the title's line.
  const order = patternOrder(grammar.patterns);
  const rows = order.map(({ id }) => {
    const p = grammar.patterns[id];
    // A pattern's name, and a line only when it's retired. What it builds on and where it's from are on its page.
    return ui.listRow({ title: p.name, sub: p.retired ? "Retired" : undefined, href: patternHref(lang, id) });
  });
  title.append(el("p", { class: "lx-muted" }, `Revision ${grammar.revision}: ${plural(order.length, "pattern")}.`));
  page.replaceChildren(title, el("div", { class: "lx-stack" }, ui.group(null, rows)));
  return { title: "Explore", back: { href: "#explore", label: "Explore" }, ready: Promise.resolve() };
}

export function renderPattern(page, lang, id) {
  const back = { href: grammarHref(lang), label: `${languageName(lang)} grammar` };
  const patterns = learnable(lang) ? grammarNow(lang)?.patterns : null;
  const p = patterns?.[id];
  if (!p) {
    page.replaceChildren(
      ui.emptyState(learnable(lang) ? `${languageName(lang)}'s grammar has no pattern “${id}”.` : "There's no such language here.", { pose: "shrug" }),
      ui.button("Back to the grammar", { onclick: () => (location.hash = grammarHref(learnable(lang) ? lang : learning())) }),
    );
    return { title: "Explore", back };
  }
  // Sentences of your packs that show it, when it's the language you're learning (content.js has its packs).
  const examples = contentLanguage() === lang ? ITEMS.filter((item) => item.concepts.includes(id)).slice(0, 3) : [];
  page.replaceChildren(
    el(
      "div",
      { class: "lx-stack" },
      ...[
        ui.pageTitle(p.name),
        p.retired ? el("p", { class: "lx-small" }, "Retired: no longer offered to new packs. What uses it keeps working.") : null,
        el("p", {}, p.about),
        examples.length ? ui.group("In your packs", examples.map((item) => ui.listRow({ title: el("span", { lang }, sentence(item)), sub: item.means }))) : null,
        p.after.length ? el("p", { class: "lx-small lx-muted" }, "Builds on: ", ...p.after.flatMap((other, i) => [i ? ", " : "", el("a", { href: patternHref(lang, other) }, patterns[other]?.name ?? other)])) : null,
        el("p", { class: "lx-small lx-muted" }, `Where it's from: ${sourceLine(p.source)}`),
      ].filter(Boolean),
    ),
  );
  return { title: "Explore", back };
}

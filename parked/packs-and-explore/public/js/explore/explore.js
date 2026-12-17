// Explore (this app, 6 Dec 2026): the grammar of the language you're learning and Add your own pack. Lexicommons' Explore, the community's
// section (packs others shared, topics, search, sharing, requests, likes and reports, all from its server), is parked in
// parked/community; our own library's packs come here in phase 0's step 5.
//   #explore[?lang]                                       the home: the grammar's row (when this device has one) and Add your own pack
//   #explore/grammar?lang, #explore/pattern/<lang>/<id>   the grammar and one pattern: grammar.js
//   #explore/own?lang                                     Add your own pack: own.js
// An address of the parked pages (#explore/item/…, #explore/requests, …) opens the home.

import * as ui from "../lx/ui.js";
import { LANGUAGES } from "../lang/index.js";
import { grammarNow } from "../lang/grammar.js";
import { learning } from "../study/learning.js";
import { grammarRow, renderGrammar, renderPattern } from "./grammar.js";
import { ownRow, renderOwn } from "./own.js";

function renderHome(page, params = {}) {
  const lang = params.lang && LANGUAGES[params.lang] && params.lang !== "en" ? params.lang : learning();
  page.replaceChildren(...[grammarNow(lang) ? grammarRow(lang) : null, ui.group(null, [ownRow(lang)])].filter(Boolean));
  // A tab's own page: the header names it, with no way back.
  return { title: "Explore", ready: Promise.resolve() };
}

/** Renders an Explore page into `page`. Returns { title, back?, ready? }. */
export function renderExplore(page, rest = [], params = {}) {
  if (rest[0] === "grammar") return renderGrammar(page, params);
  if (rest[0] === "pattern" && rest[1] && rest[2]) return renderPattern(page, rest[1], rest[2]);
  if (rest[0] === "own") return renderOwn(page, params);
  return renderHome(page, params);
}

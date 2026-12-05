// The design page's reader demos and their helpers, taken out of public/js/design.js (parked 4 Dec 2026).
// They used: import { librarySection } from "./design-library.js"; import { aiSection } from "./design-ai.js"; import { practiceSection } from "./design-practice.js"; import { knownWordCell, openReader } from "./read/reader.js"; import { parseText } from "./read/import-text.js"; import { demoBook, demoWeave } from "./read/demo-sample.js"; import { knownForShare } from "./read/woven-text.js"; 

function readerSection() {
  const lookup = el("div", { class: "ds-lookup" }, popover("de buurman"));
  const text = el("div", { part: "reader-text" }, ui.wovenParagraph(WOVEN, (seg) => lookup.replaceChildren(popover(seg.nl))));
  const book = parseText(READER_DEMO_TEXT, { title: "The Bakery on the Corner" });
  // The board's three lines are verse lines (a book from the library marks them so; a pasted text can't tell).
  for (const para of book.paras) if (/^(Fresh|Cake|Closed)$/.test(book.words[para.s])) para.k = "v";
  // Two reading screens, each in a phone-sized frame: the bars up with the settings open, and zen in chapter 2.
  const frame = (wide = false) => el("div", { class: wide ? "ds-reader-frame ds-reader-frame-wide" : "ds-reader-frame" });
  const up = frame();
  const zen = frame();
  const paged = frame();
  const spread = frame(true);
  const withBars = openReader(up, { book, word: 0, mode: "scroll" });
  withBars.showSheet("settings");
  openReader(zen, { book, word: book.paras[book.chapters[1].para].s, mode: "scroll" }).setZen(true);
  // Pages lays itself out once the frame is on the page (the reader measures its lines). A frame wider than tall (and
  // at least 700 px) shows two pages side by side, as a landscape or wide screen does.
  openReader(paged, { book, word: 0, mode: "pages" }).setZen(true);
  openReader(spread, { book, word: 0, mode: "pages" }).setZen(true);
  // Highlights: one with a note (its ✦ solid), one without (faint). A highlight's note open from its ✦, and the list
  // from the bar.
  const word = (w) => book.words.indexOf(w);
  const marks = [
    { start: word("switched"), end: word("switched") + 3, note: "Every morning, before anyone else is up." },
    { start: word("radio") - 1, end: word("radio") + 3 },
  ];
  const noted = frame();
  const listed = frame();
  // Pinched in: the page itself, twice as big, about a point on its first lines.
  const pinched = frame();
  const zoomedReader = openReader(pinched, { book, word: 0, mode: "pages" });
  zoomedReader.setZen(true);
  // Once its fonts are in and it's laid out (a layout after that would end the zoom, as a real one does).
  document.fonts.ready.then(() =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const r = pinched.getBoundingClientRect();
        zoomedReader.zoomTo(2, r.left + r.width * 0.3, r.top + r.height * 0.45);
      }),
    ),
  );
  // Search in Contents: every place, its words marked, its chapter under it.
  const searched = frame();
  openReader(searched, { book, word: 0, mode: "scroll" }).search("mila");
  openReader(noted, { book, word: marks[0].start, mode: "scroll", highlights: marks }).showSheet("note");
  openReader(listed, { book, word: 0, mode: "scroll", highlights: marks }).showSheet("highlights");
  // A woven text: a short one of ours, with about half its words known, so one sentence shows whole.
  const woven = frame();
  const sample = demoBook();
  const sampleWeave = demoWeave(sample);
  const wovenReader = openReader(woven, { book: sample, weave: sampleWeave, know: knownForShare(sampleWeave, 0.6), mode: "scroll" });
  wovenReader.setZen(true);
  // A word's card, and a sentence's: from the woven sample, a word you know and its sentence.
  const cardKnown = knownForShare(sampleWeave, 0.6);
  const cardWord = sampleWeave.sentences.flatMap((S) => S.t.map(([, lemma], k) => (lemma && cardKnown.has(lemma) ? S.s + k : -1))).find((i) => i >= 0);
  const wordCardFrame = frame();
  const sentenceCardFrame = frame();
  // The word's card has its meaning, as a layer's definitions give it (written here for the demo's "bakkerij").
  const bakery = sample.words.indexOf("bakery");
  const sampleDefinitions = {
    layer: { format: "lexicommons-definitions", v: 1, lang: "nl", in: "en", licence: "CC-BY-SA-4.0", credit: "Written for this page", entries: { bakkerij: { senses: [{ pos: "noun", def: "a bakery; a shop or place where bread and cakes are made and sold", example: ["De bakkerij gaat om zeven uur open.", "The bakery opens at seven o'clock."] }] } } },
  };
  openReader(wordCardFrame, { book: sample, weave: sampleWeave, know: cardKnown, mode: "scroll", definitions: sampleDefinitions }).card(bakery);
  openReader(sentenceCardFrame, { book: sample, weave: sampleWeave, know: cardKnown, mode: "scroll" }).card(cardWord, { whole: true });
  // Holding a word ("bread", still in English here), once the frame is on the page: the toolbar is placed by the word.
  // Two words on, faint, the handle a drag would land on.
  requestAnimationFrame(() => {
    const at = sample.words.indexOf("bread");
    wovenReader.select(at);
    showLanding(woven, at + 2);
  });
  return section(
    "reader",
    "Reader",
    "The reading screen opens over the Read tab: one chapter at a time, every word its own place in the text. The bars are visitors: a tap puts them away (zen), a tap at the top or bottom of the page brings them back, and the chevron does both. The settings rise from behind their button with no shade, and the text size keeps the word you were reading where it was. In pages (the default), the chapter is cut into whole-line pages that turn with a curl you can drag; on a landscape or wide screen they come two side by side. Hold words to highlight them or write a note: a ✦ in the margin opens a highlight's note, and the bar lists them all. Contents searches the whole text, and two fingers zoom the page itself.",
    el("div", { class: "ds-grid ds-reader-frames" }, demo("Bars up, settings open", up), demo("Zen, in chapter 2", zen), demo("Pages: drag the page to turn it, or tap its right side", paged), demo("Woven: the words you know in Dutch; tap one for its meaning, hold one to select it", woven), demo("A highlight's note, from its ✦ (a highlight with a note has a solid ✦)", noted), demo("Highlights and notes, from the bar: yours by chapter", listed), demo("Search in Contents: every place in the text, by chapter", searched), demo("Pinched in: two fingers zoom the page itself, one moves it", pinched), demo("A word's card: tap the held words, More on a word's meaning, or a word in Your words", wordCardFrame), demo("A sentence's card: hold more than a word, then tap it", sentenceCardFrame)),
    // Outside the grid, so it can be wider than a phone.
    demo("Pages on a landscape or wide screen: two side by side, turned together", spread),
    el("p", { class: "lx-muted ds-intro-text" }, "A diglot weave: English with Dutch woven in, more of it as you learn. Tapping a Dutch word shows its meaning and counts as a miss on that word. A flipped sentence is all Dutch, with its literal line underneath."),
    el("div", { class: "ds-woven" }, text, lookup),
    demo("A file dragged over the Read tab", el("div", { part: "read-drop" }, "Drop an EPUB or a text file to add it")),
    states("Woven words", [
      ["plain", el("button", { part: "woven-word", type: "button", lang: "nl" }, "de tuin")],
      ["new", el("button", { part: "woven-word", state: "new", type: "button", lang: "nl" }, "het raam")],
      ["looked up", el("button", { part: "woven-word", state: "looked-up", type: "button", lang: "nl" }, "de buurman")],
      ["just added, its English over it", el("span", { part: "woven-word", state: "new", lang: "nl", class: "ds-woven-gloss" }, el("ruby", {}, "brood", el("rt", { part: "reader-gloss" }, "bread")))],
      [
        "just added in Japanese: its reading over it, its English under it",
        el("span", { part: "woven-word", state: "new", lang: "ja", class: "ds-woven-gloss ds-reading-word" }, el("ruby", {}, el("ruby", {}, "角", el("rt", { part: "reading" }, "かど")), el("rt", { part: "reader-gloss", state: "under" }, "corner"))),
      ],
      ["a whole sentence's Dutch-order line, on tap", el("span", { part: "reader-text" }, "Ik heb het boek gelezen. ", el("button", { part: "reader-literal-toggle", type: "button", "aria-label": "Show the Dutch-order line", "aria-expanded": "false" }, icon("moved")))],
      ["suggested: a word to learn next, still English", el("span", { part: "reader-text" }, "She was ", el("span", { part: "reader-suggestion" }, "tired"), " of sitting there.")],
      [
        "a Dutch book with English help: over the words you don't know, a word you knew looked up",
        el("span", { part: "reader-text", lang: "nl" }, el("span", { part: "reader-word" }, el("ruby", {}, "Waarom", el("rt", { part: "reader-gloss", lang: "en" }, "why"))), " ", el("span", { part: "reader-word" }, "heb"), " ", el("span", { part: "reader-word", state: "looked-up" }, "jij"), " ", el("span", { part: "reader-word" }, el("ruby", {}, "huiswerk", el("rt", { part: "reader-gloss", lang: "en" }, "homework")))),
      ],
      ["its help in place: the English in Dutch order", el("span", { part: "reader-text" }, el("span", { part: "reader-help", lang: "en" }, "Why"), " heb jij je ", el("span", { part: "reader-help", lang: "en" }, "homework"), " niet ", el("span", { part: "reader-help", lang: "en" }, "made"), "?")],
    ]),
    demo("A picture book's page: its picture over its text", pictureBookDemo()),
    demo(
      "Words you already know: tap the ones you know, × passes one over (known: as it goes)",
      el("div", { part: "known-grid", class: "ds-known-grid" }, ...["zij", "zijn", "het", "een", "de", "en"].map((lemma, k) => knownWordCell(lemma, { lang: "nl", state: k === 1 ? "known" : undefined }))),
    ),
  );
}


// A picture book's page as the reader lays it out (a drawn picture, so the page needs nothing from the library), and
// the credits at the end of the book.
function pictureBookDemo() {
  const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 190"><rect width="400" height="190" fill="#6b8fb5"/><circle cx="320" cy="50" r="26" fill="#f2d16b"/><path d="M0 150 Q100 110 200 150 T400 140 V190 H0Z" fill="#4c7a4f"/><rect x="150" y="80" width="14" height="70" fill="#7a5537"/><circle cx="157" cy="70" r="36" fill="#3f6b42"/><circle cx="178" cy="62" r="7" fill="#e8a04c"/></svg>')}`;
  return el(
    "div",
    { part: "reader-text", class: "ds-picture-page", lang: "nl" },
    el("figure", { part: "reader-picture" }, el("img", { src: picture, alt: "A cat in a tree", width: 400, height: 190 })),
    el("p", {}, "Waarom heb jij je huiswerk niet gemaakt?"),
    el("section", { part: "reader-credits", "aria-label": "About this book" }, el("h2", {}, "About this book"), el("p", {}, "A made-up page for this demo, under CC BY 4.0."), el("p", {}, el("span", { class: "lx-muted" }, "Pictures: "), "drawn for this page")),
  );
}

// The handle a drag lands on (reader-handle, state landing), held still for the demo: at the end of word i.
function showLanding(frame, i) {
  const text = frame.querySelector('[data-part="reader-text"]');
  const word = text?.querySelector(`[data-i="${i}"]:not([hidden])`);
  const landing = text?.querySelector('[data-part="reader-handle"][data-state="landing"]');
  if (!word?.getClientRects().length || !landing) return;
  const t = text.getBoundingClientRect();
  const rects = word.getClientRects();
  const r = rects[rects.length - 1];
  Object.assign(landing.style, { left: `${r.right - t.left + text.scrollLeft - 22}px`, top: `${r.top - t.top + text.scrollTop - 8}px`, height: `${r.height + 16}px` });
  landing.setAttribute("data-variant", "end");
  landing.hidden = false;
}

const WOVEN = [
  "She walked into ",
  { nl: "de keuken", en: "the kitchen" },
  " and opened ",
  { nl: "het raam", en: "the window", state: "new" },
  ". Outside, ",
  { nl: "de buurman", en: "the neighbor" },
  " was already in ",
  { nl: "de tuin", en: "the garden" },
  ". ",
  {
    flipped: ["Hij zei dat hij ", { nl: "morgen", en: "tomorrow" }, " zou komen."],
    literal: [{ text: "He said that he" }, { text: "tomorrow", moved: true }, { text: "would come." }],
  },
  " She waved and put the kettle on.",
];

const LOOKUPS = {
  "de keuken": { en: "the kitchen", note: "A de-word", level: 3 },
  "het raam": { en: "the window", note: "A het-word · new today", level: 0 },
  "de buurman": { en: "the neighbor (a man)", note: "de buurvrouw: the neighbor (a woman)", level: 2 },
  "de tuin": { en: "the garden", note: "A de-word", level: 4 },
  morgen: { en: "tomorrow", note: "Also de morgen: the morning", level: 3 },
};

function popover(nl) {
  const info = LOOKUPS[nl];
  return el(
    "div",
    { part: "word-popover", role: "status" },
    el("strong", { lang: "nl" }, nl),
    el("span", {}, info.en),
    el("span", { class: "lx-small lx-muted" }, info.note),
    el("div", { class: "lx-row" }, ui.strengthMeter(info.level), ui.iconButton("speaker", "Play audio")),
  );
}

// A short text of our own, to show the reading screen with (two chapters, a scene break, an italic phrase).
const READER_DEMO_TEXT = `Chapter 1
The Bakery on the Corner

Every morning before the sun was up, Mila unlocked the bakery on the corner and switched on the ovens. The street was quiet. Only the cat from number nine watched her through the window, as it always did.

She liked this hour best. The bread did not need her yet, the radio played old songs, and for a while the whole town seemed to belong to her. On the board behind the counter she wrote:

Fresh bread every morning
Cake on Fridays
Closed when the cat says so

* * *

By seven the first customers came in, stamping the cold from their shoes. "The usual?" she asked, and Mr. Visser nodded, as he had nodded every morning for _eleven years_.

Chapter 2
A Letter

The letter came on a Tuesday, in a blue envelope with a stamp she had never seen before. Mila read it twice standing up, then once more sitting down.

"Dear Mila," it began, in her grandmother's careful hand.`;

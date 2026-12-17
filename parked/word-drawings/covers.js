// Cut on 17 Dec 2026: which drawing is a pack's cover (public/js/study/pack-format.js) and a book's (public/js/read/book-format.js).

/** Each topic's picture in Explore (its tile, and the head of its page): one of our word drawings, the same in every language. */
export const TOPIC_ART = { everyday: "coffee", travel: "airplane", food: "pizza", family: "party", home: "house", shopping: "bag", work: "office", school: "school", health: "bed", time: "watch", numbers: "five", weather: "day", feelings: "heart", culture: "music", grammar: "pack-grammar" };
/**
 * A topic's packs of Lexicommons' own (<language>-<topic>-1 and -2, "Food and drink" and "More food and drink"): two more of our
 * drawings, never the topic's own, so a topic's page and a shelf never show the same picture twice (scripts/test-art.mjs holds it).
 */
export const TOPIC_PACK_ART = {
  everyday: ["newspaper", "key"], travel: ["place", "train"], food: ["egg", "cake"], family: ["marry", "gift"], home: ["window", "sofa"],
  shopping: ["pay", "price"], work: ["work", "phone"], school: ["long", "book"], health: ["medicine", "water"], time: ["month", "evening"],
  numbers: ["chance", "ten"], weather: ["safe", "night"], feelings: ["calm", "luck"], culture: ["story", "film"],
};
/**
 * A topic's other drawings: the covers a learner's pack can have (picked when it's shared, else one by its id). Never the topic's own
 * (TOPIC_ART) or its packs' (TOPIC_PACK_ART), so a shelf of a topic never shows one picture twice (scripts/test-art.mjs holds it).
 */
export const TOPIC_DRAWINGS = {
  everyday: ["cup", "chair", "table", "light", "letter", "open"], travel: ["boat", "bus", "car", "far", "city", "world"],
  food: ["tea", "milk", "bottle", "ready", "piece", "part", "full"], family: ["pair", "photo", "ball"], home: ["room", "inside", "door", "chair", "table"],
  shopping: ["buy", "money", "dollar", "pocket", "pair"], work: ["plan", "write", "answer", "question", "camera"], school: ["write", "question", "answer", "find", "exactly"],
  health: ["help", "wait", "outside"], time: ["hour", "today", "tomorrow", "week", "year", "late", "time"], numbers: ["two", "three", "four", "six"],
  weather: ["coat", "hat", "outside", "light"], feelings: ["beautiful", "win", "lose", "free", "secret"], culture: ["camera", "photo", "world", "city", "treasure"],
  grammar: ["between", "behind", "under", "next", "exactly"],
};
/** The drawings a pack about these topics may have as its cover, in its topics' order, each once. */
export const coverChoices = (topics = []) => [...new Set(topics.flatMap((id) => TOPIC_DRAWINGS[id] ?? []))];
// FNV-1a: ids a letter apart land far apart.
const fnv = (text) => [...String(text)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
/**
 * A learner's pack's cover when it chose none: one of its first topic's drawings by its id, the next along when that one's already on the
 * shelf (`used`, which it adds to), so a shelf repeats one only past the set's size; null with no topic (a drawn book stands in).
 */
export function coverByIdOf(id, topics = [], used = null) {
  const set = TOPIC_DRAWINGS[topics[0]];
  if (!set?.length) return null;
  const start = fnv(id) % set.length;
  for (let k = 0; k < set.length; k++) {
    const drawing = set[(start + k) % set.length];
    if (!used?.has(drawing)) return used?.add(drawing), drawing;
  }
  return set[start];
}
/** Which of the art's three paints a learner's pack wears, by its id, never `not` (its drawing's own ground). */
export function paintOf(id, not = null) {
  const choices = ["teal", "sun", "violet"].filter((paint) => paint !== not);
  return choices[fnv(`${id}:paint`) % choices.length];
}

const TOPIC_PACK = new RegExp(`^[a-z]{2,3}(?:-[a-z]+)?-(${Object.keys(TOPIC_PACK_ART).join("|")})-([12])$`);

/**
 * A ready-made pack's cover: the id of a drawing in public/pictures/ (loadPictures, then pictureNode, as a word picture), or null
 * for any other pack, which gets a designed cover. "grammar" is a language's grammar. A starter's field follows its language,
 * so a shelf of them isn't one color. A topic's packs have its TOPIC_PACK_ART.
 */
export function coverOfPack(id) {
  if (typeof id !== "string") return null;
  if (id === "grammar") return "pack-grammar";
  const topical = TOPIC_PACK.exec(id);
  if (topical) return TOPIC_PACK_ART[topical[1]][Number(topical[2]) - 1];
  if (id === "starter-word-order") return "pack-starter"; // Dutch's starter, from before starters were named by their language
  if (id === "path-nl" || id === "words-nl-strong" || /^words-nl-(0[1-9]|10)$/.test(id)) return `pack-${id}`;
  // Spanish's, French's, German's, Portuguese's, Italian's, Russian's and Japanese's lessons: the same drawing as Dutch's, a path
  // winding to a flag (a learner sees only their own language's path, so no shelf shows it twice). Each language's path is named here as it lands.
  if (id === "path-es" || id === "path-fr" || id === "path-de" || id === "path-pt" || id === "path-it" || id === "path-ru" || id === "path-ja") return "pack-path-nl";
  // Blue Horizon's own courses, one pack per CEFR level (it-a1): the same path drawing, since each is a language's course (10 Dec 2026).
  if (/^[a-z]{2,3}-[abc][12]$/.test(id)) return "pack-path-nl";
  // Japanese's letters (a pack that teaches a script): a card with あ brushed on it, and the brush.
  if (id === "kana-ja") return "pack-kana";
  // English's starters, one for each language its learners speak: starter-en (from Spanish) and starter-en-from-<code> (starter-en-from-ja,
  // starter-en-from-zh-hant). Their field follows the learners' language, as another language's starter's follows its own, so a shelf of
  // English starters isn't one color.
  const english = /^starter-en(?:-from-([a-z]{2,3}(?:-[a-z]+)?))?$/.exec(id);
  // Any other starter-en-… isn't a language's starter ("en-from" is no language).
  const starter = english || id.startsWith("starter-en-") ? null : /^starter-([a-z]{2,3}(?:-[a-z]+)?)$/.exec(id);
  const key = english ? english[1] ?? "es" : starter?.[1];
  if (!key) return null;
  const sum = [...key].reduce((n, c) => n + c.charCodeAt(0), 0);
  return ["pack-starter", "pack-starter-sun", "pack-starter-violet"][sum % 3];
}

// A book's kind, from what it says about itself. Non-fiction first (it holds "fiction"), and history etc. after fiction, so science fiction is fiction.
function kindOfBook(book) {
  if (["novel", "stories", "children", "nonfiction"].includes(book?.kind)) return book.kind;
  const about = [book?.subjects, book?.topics].flat().filter((s) => typeof s === "string").join(" ").toLowerCase();
  if (/non-?fiction/.test(about)) return "nonfiction";
  if (/child|kids|fairy|nursery|picture book/.test(about)) return "children";
  if (/short stor|stories|tales/.test(about)) return "stories";
  if (/fiction|novel/.test(about)) return "novel";
  if (/history|science|biograph|essay|memoir|travel|nature/.test(about)) return "nonfiction";
  return null;
}

/** The shelf's books with no cover of their own that have a drawing of their own (book-<id>), of what the book is about. */
const DRAWN_BOOKS = new Set(["carroll-alice-wonderland-opening"]);

/**
 * A drawn cover for a book with none of its own: a drawing's id in public/pictures/ (loadPictures, then pictureNode, cropped to the
 * cover from the square's middle). A shelf book's own drawing first; for any other book, its kind (novel, stories, children, nonfiction) comes from its kind, subjects or topics; a book
 * that says none gets one from its id, so a shelf isn't one drawing. Its color follows its id, so the same book always looks the same.
 */
/** A book's own drawing (DRAWN_BOOKS), or null: the shelf never gives a book a drawing of its kind, which would repeat across books. */
export const ownDrawingOf = (book) => (typeof book?.id === "string" && DRAWN_BOOKS.has(book.id) ? `book-${book.id}` : null);

export function coverOfBook(book) {
  if (typeof book?.id === "string" && DRAWN_BOOKS.has(book.id)) return `book-${book.id}`;
  const hash = [...String(book?.id ?? book?.title ?? "")].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const kind = kindOfBook(book) ?? ["novel", "stories", "children", "nonfiction"][hash % 4];
  return `book-${kind}${(hash >>> 2) & 1 ? "-2" : ""}`;
}


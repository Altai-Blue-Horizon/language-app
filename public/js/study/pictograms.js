// ARASAAC's pictograms (Rafael, 15 Dec 2026; strategy, Pictures): which one a word or fixed phrase has, one list per language,
// public/pictograms/<language>.json:
//   { format: "abh-pictograms", version: 1, language, files: { "<ARASAAC number>": "<hash>" },
//     units: { "w:<lemma>" | "c:<phrase>": { id: <number>, card?: true } | null } }
// card: the picture also fits another word, or is a symbol nobody could guess: it goes on the word's card and beside its English, and is
// never the question. null: looked at, and it has none (so no older drawing stands in). A unit the list doesn't name isn't done yet.
// The list is kept apart from the packs because its licence is another: CC BY-NC-SA (NOTICE), the course is CC BY-SA.
// Written by scripts/stamp-pictograms.mjs, held by scripts/test-pictograms.mjs. No DOM; study/pictures.js fetches and draws.

export const PICTOGRAMS = "/pictograms/";
/** A pictogram's id among the app's pictures, as a word's `picture` names it. */
export const PICTOGRAM_ID = /^ara-([1-9]\d{0,6})$/;
const UNIT = /^(?:w:.+|c:[a-z0-9-]+)$/;
const HASH = /^[0-9a-f]{10}$/;

/** The languages with a list (scripts/test-pictograms.mjs holds it to the folder): no other is asked for, or it would be a 404 on every start. */
export const PICTOGRAM_LANGUAGES = ["it"];

export const pictogramListUrl = (language) => `${PICTOGRAMS}${language}.json`;

/** A list as it may be used, or null when it isn't one; an entry that isn't right, or whose file isn't listed, is left out. */
export function readPictograms(data, language) {
  if (!data || data.format !== "abh-pictograms" || data.version !== 1 || data.language !== language) return null;
  const files = new Map(Object.entries(data.files ?? {}).filter(([id, hash]) => PICTOGRAM_ID.test(`ara-${id}`) && typeof hash === "string" && HASH.test(hash)));
  const units = new Map();
  for (const [unit, entry] of Object.entries(data.units ?? {})) {
    if (!UNIT.test(unit)) continue;
    if (entry === null) units.set(unit, null);
    else if (files.has(String(entry?.id))) units.set(unit, { picture: `ara-${entry.id}`, card: entry.card === true });
  }
  return { language, files, units };
}

/** Where a pictogram is (its name carries its hash, so a changed one replaces what's kept), or null when the list has no such file. */
export function pictogramUrl(list, picture) {
  const id = PICTOGRAM_ID.exec(picture ?? "")?.[1];
  const hash = id && list?.files.get(id);
  return hash ? `${PICTOGRAMS}${id}.png?h=${hash}` : null;
}

/**
 * A unit's pictures as a lesson's thing holds them: { picture } (may be a question), { cardPicture } (the card only), {} (none), or null when the
 * list doesn't name the unit.
 */
export function pictogramsOf(list, unit) {
  if (!list?.units.has(unit)) return null;
  const entry = list.units.get(unit);
  return entry ? (entry.card ? { cardPicture: entry.picture } : { picture: entry.picture }) : {};
}

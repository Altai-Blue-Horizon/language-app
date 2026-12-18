// The Vocabulary hub's settings (strategy, "The first launch": batches of 3, 5, 8 or 10 new words, default 5; reviews of 10, 20, 50 or all,
// default 20), chosen on the profile (Settings' first page: shell/settings.js) and kept on this device. Speaking comes with its own step: it stays off.

import { BATCH_SIZES, DEFAULT_BATCH } from "./learn.js";
import { DEFAULT_REVIEW, REVIEW_SIZES } from "./reviews.js";

const KEY = "lx.vocab.settings.v1";

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

/** New words in a batch: one of BATCH_SIZES. */
export const batchSize = () => (BATCH_SIZES.includes(read().batch) ? read().batch : DEFAULT_BATCH);
/** Words in a review: one of REVIEW_SIZES (Infinity: all). */
export const reviewSize = () => {
  const size = read().review === "all" ? Infinity : read().review;
  return REVIEW_SIZES.includes(size) ? size : DEFAULT_REVIEW;
};

/** Chooses: { batch } and/or { review } (Infinity: all). A size the strategy doesn't name is refused. */
export function choose({ batch, review } = {}) {
  const next = read();
  if (batch !== undefined) {
    if (!BATCH_SIZES.includes(batch)) throw new Error(`a batch of ${batch} isn't one of ${BATCH_SIZES}`);
    next.batch = batch;
  }
  if (review !== undefined) {
    if (!REVIEW_SIZES.includes(review)) throw new Error(`a review of ${review} isn't one of ${REVIEW_SIZES}`);
    next.review = review === Infinity ? "all" : review;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

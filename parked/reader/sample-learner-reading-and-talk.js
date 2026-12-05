// The sample learner's simulated reading (reader) and conversations (AI practice), taken out of public/js/study/sample-learner.js
// with the reader and AI (parked 4 Dec 2026). The presets had reading: 0.18 / 0.3 and talk: 0.05 / 0.07 (months / year); the
// daily loop called: if (preset.reading && rng.next() < preset.reading) doReading(rng.whole(6, 26), ago);
//                   if (preset.talk && rng.next() < preset.talk) doTalk();

  // ----- reading and talking -----
  const book = `sample-${rng.hex(6)}`;
  const readMoments = new Map(); // a day → its pages' moments, every reading that day
  const version = rng.hex(16);
  let sentenceAt = 0;
  function doReading(minutes, ago) {
    const start = clock;
    const end = start + minutes * MINUTE;
    const known = [...introduced].filter((unit) => unit.startsWith("p:"));
    const vocabulary = [...introduced].filter((unit) => unit.startsWith("w:"));
    if (!known.length || vocabulary.length < 30) return;
    const moments = [];
    while (clock < end) {
      const at = tick(40, 95);
      moments.push(at);
      const page = [];
      for (let s = 0; s < rng.whole(3, 6); s++) {
        sentenceAt++;
        const item = `${book}@${version}#${sentenceAt}`;
        for (let n = 0; n < rng.whole(1, 2); n++) {
          // A sentence read with its patterns' help: right, with a nudge (a hard grade).
          const unit = rng.pick(known);
          review(unit, "read", clock, "hard");
          page.push({ concept: unit, outcome: "right", help: "nudge", test: "recall", skill: "read", activity: "reader", item });
        }
        for (let n = 0; n < rng.whole(3, 7); n++) {
          const unit = rng.pick(vocabulary);
          if (!(memory.get(unit)?.cards.read?.stability >= SOLID)) page.push({ concept: unit, outcome: "met", test: "recall", skill: "read", activity: "reader", item });
        }
        // A word looked up: you didn't know it there.
        if (rng.next() < 0.18) {
          const unit = rng.pick(vocabulary);
          review(unit, "read", clock, "again");
          page.push({ concept: unit, outcome: "wrong", test: "recall", skill: "read", activity: "reader", item });
        }
      }
      rows(at, page);
    }
    // Five minutes of reading is a finished thing, by the gaps between the day's pages, each up to 3 minutes (done.js counts them the same
    // way, over all of a day's reading).
    const day = dayKey(dayStart(ago) + 12 * 3_600_000);
    const all = [...(readMoments.get(day) ?? []), ...moments];
    readMoments.set(day, all);
    let ms = 0;
    for (let i = 1; i < all.length; i++) ms += Math.min(3 * MINUTE, all[i] - all[i - 1]);
    for (let n = 1; n <= Math.floor(ms / (5 * MINUTE)); n++) finished("read", `${day}#${n}`, all.at(-1));
  }
  function doTalk() {
    const known = [...introduced].filter((unit) => memory.get(unit)?.graded);
    if (known.length < 40) return;
    const practice = rng.hex(16);
    const turns = rng.whole(4, 9);
    const at = [];
    for (let t = 0; t < turns; t++) {
      const when = tick(35, 110);
      at.push(when);
      const how = rng.next() < 0.7 ? "spoken" : "typed";
      const graded = [];
      for (let n = 0; n < rng.whole(1, 3); n++) {
        const unit = rng.pick(known);
        const marked = rng.next() < 0.6;
        const outcome = answer(unit, when, { test: "free", skill: "say", ease: -0.03, how }, marked);
        graded.push({ concept: unit, outcome, test: "free", skill: "say", how, activity: "practice:conversation", source: "ai", practice, item: `practice:${practice}:${t * 2 + 1}`, ...(outcome === "wrong" ? { marked } : {}) });
      }
      rows(when, graded);
    }
    if (at.length >= 3) finished("talk", practice, at[2]);
  }


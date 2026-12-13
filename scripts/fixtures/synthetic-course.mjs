// A made-up course that keeps every course rule (public/js/study/course-plan.js), for the course tests: units with real
// paths (lessons, a story, a speaking task, a speed round, the unit test), lessons of 15 new words, sentences that
// introduce one new word at a time with words already known, stories that reuse earlier units' words. Words are named
// after where they're taught ("bread1w3": unit bread, lesson 1, word 3), so a test can break one rule on purpose.
//
//   syntheticCourse(units) → { pack, plan, places }
//     units: [{ id, needs: [id], optional?: true, lessons?: 2 }] in an order where a unit comes after the units it needs

export const PLACES = { roma: { name: "Roma", lat: 41.9, lon: 12.5 }, milano: { name: "Milano", lat: 45.46, lon: 9.19 }, bari: { name: "Bari", lat: 41.12, lon: 16.87 } };
const PLACE_IDS = Object.keys(PLACES);
export const WORDS_PER_LESSON = 15;

export function syntheticCourse(units) {
  const pack = { id: "test", lessons: [], items: [], stories: [], tasks: [] };
  const taughtBy = new Map(); // unit id → [lemma] its lessons teach
  const plan = { format: "abh-course", version: 2, language: "it", map: "italy", units: [], removed: [] };
  for (const [u, unit] of units.entries()) {
    const earlier = [...new Set(ancestorsOf(unit.id, units).flatMap((id) => taughtBy.get(id) ?? []))];
    const mine = [];
    const path = [];
    const lessons = unit.lessons ?? 2;
    for (let l = 1; l <= lessons; l++) {
      const lessonId = `${unit.id}${l}`;
      const words = [];
      const items = [];
      for (let k = 1; k <= WORDS_PER_LESSON; k++) {
        const lemma = `${lessonId}w${k}`;
        words.push({ lemma, forms: [lemma], means: lemma });
        // One new word with up to two words already known (from this unit before it, or an earlier unit).
        const known = [...earlier, ...mine];
        const others = known.length ? [known[(k * 7) % known.length], known[(k * 13 + 1) % known.length]] : [];
        const id = `${lessonId}-s${k}`;
        pack.items.push({ id, words: [[lemma, lemma], ...[...new Set(others)].map((w) => [w, w])] });
        items.push(id);
        mine.push(lemma);
      }
      pack.lessons.push({ id: lessonId, title: lessonId, words, phrases: [], concept: null, items });
      path.push({ lesson: `test/${lessonId}` });
      if (l === 1) {
        // The story after the first lesson: its words half from earlier units (where there are any), half from this lesson.
        const pool = earlier.length ? [...earlier.slice(0, 10), ...mine.slice(0, 10)] : mine.slice(0, 15);
        pack.stories.push({ id: `${unit.id}-story`, title: `${unit.id} story`, lines: [0, 1, 2].map((n) => ({ text: pool.slice(n * 4, n * 4 + 4).join(" "), means: "…", words: pool.slice(n * 4, n * 4 + 4).map((w) => [w, w]) })), glossed: {}, questions: [{ q: "?", options: ["a", "b"], answer: 0 }] });
        path.push({ story: `test/${unit.id}-story` });
      }
    }
    pack.tasks.push({ id: `${unit.id}-say`, kind: "speaking", prompt: "Say it.", parts: [{ says: "the first word", accept: [mine[0]] }], model: { text: mine.slice(0, 3).join(" "), words: mine.slice(0, 3).map((w) => [w, w]) } });
    path.push({ speaking: `test/${unit.id}-say` }, { speed: true }, { test: true });
    taughtBy.set(unit.id, mine);
    plan.units.push({ id: unit.id, title: unit.id, canDo: `Do ${unit.id}`, place: PLACE_IDS[u % PLACE_IDS.length], needs: [...unit.needs], ...(unit.optional ? { optional: true } : {}), path });
  }
  return { pack, plan, places: PLACES };
}

function ancestorsOf(id, units) {
  const byId = new Map(units.map((unit) => [unit.id, unit]));
  const seen = new Set();
  const walk = (at) => {
    for (const need of byId.get(at)?.needs ?? []) {
      if (seen.has(need)) continue;
      seen.add(need);
      walk(need);
    }
  };
  walk(id);
  return [...seen];
}

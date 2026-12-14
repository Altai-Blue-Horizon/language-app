// What the end of a lesson shows (Rafael, 14 Dec 2026: canvas "End of a lesson · A" with a touch of C; it replaces the tallies such as
// "8/11" that said nothing): how far the lesson is, the things met for the first time today, and the things that climbed a tier. Pure: the
// states before and after the session are handed in (progress.js unitState: { isNew, tier }), so the session and the test use one rule.
//
//   lessonSummary({ own, touched, before, after }) → { met, total, metToday, left, newToday: [{ unit, tier }], climbed: [{ unit, from, to }] }
//     own       the lesson's own new things' units (formOnly ones left out by the caller), in the lesson's order
//     touched   every unit the session asked or met
//     before, after   unit → its state at the session's start and now
//   met / total     the lesson's own things met so far, of all of them; metToday: met for the first time in this session; left: still to meet
//   newToday        those met first today, with the tier they have now (Bronze, or Not started when only shown on a card)
//   climbed         things known before (the lesson's or any other) whose tier rose in this session, highest first (climbsAmong)
//
//   climbsAmong(units, before, after) → [{ unit, from, to }]: the units known before whose tier rose, highest first, each once; the end of a
//   lesson and the climb card in a session (session.js) use the same rule

export function lessonSummary({ own = [], touched = [], before, after }) {
  const met = own.filter((unit) => !after(unit).isNew);
  const newToday = met.filter((unit) => before(unit).isNew).map((unit) => ({ unit, tier: after(unit).tier }));
  const climbed = climbsAmong(touched, before, after);
  return { met: met.length, total: own.length, metToday: newToday.length, left: own.length - met.length, newToday, climbed };
}

export function climbsAmong(units, before, after) {
  return [...new Set(units)]
    .filter((unit) => !before(unit).isNew && after(unit).tier > before(unit).tier)
    .map((unit) => ({ unit, from: before(unit).tier, to: after(unit).tier }))
    .sort((a, b) => b.to - a.to || b.to - b.from - (a.to - a.from));
}

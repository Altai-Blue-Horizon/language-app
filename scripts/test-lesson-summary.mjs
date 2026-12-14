// The end of a lesson's numbers (study/lesson-summary.js; Rafael, 14 Dec 2026): how far the lesson is, what was met first today, what
// climbed a tier. On made-up states: a lesson of 13 things, 3 met before, 4 more met today; 2 known things (one of them another lesson's)
// climbed, 1 stayed, 1 fell.
//   node scripts/test-lesson-summary.mjs   (exit 0 = pass)
//   PLANT=newclimb  counts new things as climbed (must fail)
//   PLANT=touched   counts only the lesson's own things as climbed (must fail)
import { lessonSummary as real } from "../public/js/study/lesson-summary.js";

const plant = process.env.PLANT;
const lessonSummary = (args) => {
  const sum = real(args);
  if (plant === "newclimb") return { ...sum, climbed: [...sum.climbed, ...sum.newToday.map(({ unit, tier }) => ({ unit, from: 0, to: tier }))] };
  if (plant === "touched") return { ...sum, climbed: sum.climbed.filter(({ unit }) => args.own.includes(unit)) };
  return sum;
};

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

const own = Array.from({ length: 13 }, (_, i) => `w:w${i}`);
const fresh = { isNew: true, tier: 0 };
const before = new Map(own.map((unit, i) => [unit, i < 3 ? { isNew: false, tier: 1 } : fresh]));
const after = new Map(own.map((unit, i) => [unit, i < 3 ? { isNew: false, tier: i === 0 ? 2 : 1 } : i < 7 ? { isNew: false, tier: 1 } : fresh]));
// Another lesson's word that climbed two tiers, one that stayed, one that fell.
before.set("w:ciao", { isNew: false, tier: 2 });
after.set("w:ciao", { isNew: false, tier: 4 });
before.set("w:grazie", { isNew: false, tier: 2 });
after.set("w:grazie", { isNew: false, tier: 2 });
before.set("c:piacere", { isNew: false, tier: 3 });
after.set("c:piacere", { isNew: false, tier: 2 });
const touched = [...own.slice(0, 7), "w:ciao", "w:grazie", "c:piacere", "w:ciao"];
const sum = lessonSummary({ own, touched, before: (u) => before.get(u) ?? fresh, after: (u) => after.get(u) ?? fresh });

check("7 of 13 met, 4 of them today, 6 still to come", sum.met === 7 && sum.total === 13 && sum.metToday === 4 && sum.left === 6, JSON.stringify(sum));
check("the things met first today, in the lesson's order, with their tier now", JSON.stringify(sum.newToday) === JSON.stringify(own.slice(3, 7).map((unit) => ({ unit, tier: 1 }))), JSON.stringify(sum.newToday));
check("climbed: known things whose tier rose, another lesson's too, the highest first, each once", JSON.stringify(sum.climbed) === JSON.stringify([{ unit: "w:ciao", from: 2, to: 4 }, { unit: "w:w0", from: 1, to: 2 }]), JSON.stringify(sum.climbed));
check("a thing that stayed or fell is not climbed, and a new thing never is", !sum.climbed.some(({ unit }) => ["w:grazie", "c:piacere", ...own.slice(3)].includes(unit)));
const done = lessonSummary({ own: own.slice(0, 3), touched: [], before: (u) => before.get(u), after: (u) => after.get(u) });
check("a lesson met in full has nothing left", done.left === 0 && done.met === 3 && done.metToday === 0);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

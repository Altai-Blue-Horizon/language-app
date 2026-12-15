// The 8 tiers (strategy, Practice and timing; public/js/study/scheduler.js TIER_DAYS, progress.js tierOfState): their boundaries,
// an idea held until it's firm, the tier shown being the lowest strength you train, and simulated learners: a word answered right
// at every due date climbs one or two tiers a review up to Diamond, a miss brings it down, and the same answers give the same tiers in
// Bogotá, Ulgii and Zurich.
//   node scripts/test-tiers.mjs   (exit 0 = pass)
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { IDEA_FIRM, TIER_DAYS, TIERS, dueAtOf, replay, strengthAt, tierOf, tierOfMemory } from "../public/js/study/scheduler.js";
import { tierOfState } from "../public/js/study/progress.js";

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const DAY = 86_400_000;

// Boundaries: under 1 day, 1–3 days, 3–7, 1–3 weeks, 3–8 weeks, 2–6 months, 6–12 months, a year or more.
{
  const cases = [[0.2, 1], [0.99, 1], [1, 2], [2.9, 2], [3, 3], [6.9, 3], [7, 4], [20.9, 4], [21, 5], [55.9, 5], [56, 6], [181, 6], [182, 7], [364, 7], [365, 8], [5000, 8]];
  const wrong = cases.filter(([days, tier]) => tierOf(days) !== tier).map(([days, tier]) => `${days} days: ${tierOf(days)}, not ${tier}`);
  check("each stability falls in the strategy's tier", !wrong.length, wrong.join("; "));
  check("there are 8 tiers, about ×3 apart", TIERS === 8 && TIER_DAYS.length === 7 && TIER_DAYS.slice(1).every((d, i) => d / TIER_DAYS[i] >= 2 && d / TIER_DAYS[i] <= 3.5), JSON.stringify(TIER_DAYS));
}

// A word answered right at each due date.
const start = Date.UTC(2026, 0, 5, 14);
function climb(unit, answers, skill = "say") {
  const reviews = [];
  const tiers = [];
  let at = start;
  for (const grade of answers) {
    reviews.push({ at, skill, grade });
    const memory = replay(unit, reviews).strengths[skill];
    tiers.push(tierOfMemory(unit[0], memory));
    at = dueAtOf(unit[0], memory.card.stability, at);
  }
  return tiers;
}
{
  const tiers = climb("w:pane", Array(8).fill("good"));
  check("a word answered right at each due date never drops", tiers.every((t, i) => !i || t >= tiers[i - 1]), tiers.join(" "));
  check("…climbs at most two tiers a review", tiers.every((t, i) => (i ? t - tiers[i - 1] : t) <= 2), tiers.join(" "));
  check("…and reaches Diamond (8)", tiers.at(-1) === 8, tiers.join(" "));
  const first = climb("w:pane", ["good"]);
  check("one right answer is no more than Silver (2)", first[0] <= 2, String(first[0]));
  const missed = climb("w:pane", ["good", "good", "good", "again"]);
  check("a miss brings a word down", missed[3] < missed[2], missed.join(" "));
  const hard = climb("w:pane", Array(6).fill("hard"));
  const good = climb("w:pane", Array(6).fill("good"));
  check("answers with help climb slower than answers without", hard.at(-1) < good.at(-1) || hard.reduce((a, b) => a + b) < good.reduce((a, b) => a + b), `${hard.join(" ")} vs ${good.join(" ")}`);
}

// An idea: held at Gold (3) until it has IDEA_FIRM answers on IDEA_FIRM days.
{
  const reviews = [];
  for (let d = 0; d < 2; d++) for (let k = 0; k < 4; k++) reviews.push({ at: start + d * 3 * DAY + k * 60_000, skill: "read", grade: "good" });
  const early = replay("p:present", reviews).strengths.read;
  check("an idea isn't above Gold before it's firm", tierOfMemory("p", early) <= 3, String(tierOfMemory("p", early)));
  const firm = [];
  for (let d = 0; d < 40; d++) for (let k = 0; k < 2; k++) firm.push({ at: start + d * 2 * DAY + k * 60_000, skill: "read", grade: "good" });
  const later = replay("p:present", firm).strengths.read;
  check(`an idea answered right on ${IDEA_FIRM.days}+ days climbs past Gold`, tierOfMemory("p", later) > 3, `tier ${tierOfMemory("p", later)}, stability ${later.card.stability.toFixed(1)}`);
}

// The tier shown: the lowest strength you train.
{
  const s = (tier) => ({ tier });
  check("nothing tested is tier 0", tierOfState({ read: null, hear: null, say: null }, ["read", "hear", "say"]) === 0);
  check("the lowest trained strength sets the tier", tierOfState({ read: s(6), hear: s(4), say: s(5) }, ["read", "hear", "say"]) === 4);
  check("a strength you don't train doesn't pull it down", tierOfState({ read: s(6), hear: s(2), say: s(5) }, ["read", "say"]) === 5);
  check("a word only recognised stays at Bronze until it's said", tierOfState({ read: s(7), hear: null, say: null }, ["read", "say"]) === 1);
  check("with nothing trained, all four count", tierOfState({ read: s(6), hear: s(3), write: s(4), say: s(5) }, []) === 3);
}

// strengthAt carries the tier beside the old level.
{
  const memory = replay("w:pane", [{ at: start, skill: "read", grade: "good" }]).strengths.read;
  const state = strengthAt("w", memory, start + DAY);
  check("a strength's state has its tier", state.tier === tierOfMemory("w", memory) && typeof state.level === "number", JSON.stringify({ tier: state.tier, level: state.level }));
}

// The learner's day (Rafael, 10 Dec 2026): a Bogotá evening session that runs past 7 pm (midnight UTC) is one day, as an afternoon one is.
{
  const session = (h, m) => [0, 20, 40].map((k, i) => ({ at: Date.UTC(2026, 0, 5, h, m) + k * 60_000, skill: "say", grade: i === 1 ? "again" : "good", day: "2026-01-05" }));
  const later = (day) => ({ at: Date.UTC(2026, 0, 9, 15), skill: "say", grade: "good", day });
  const evening = replay("w:sera", [...session(23, 40), later("2026-01-09")]).strengths.say;
  const afternoon = replay("w:sera", [...session(14, 0), later("2026-01-09")]).strengths.say;
  check("a session across midnight UTC counts as one learner's day, as an afternoon's does", Math.abs(evening.card.stability - afternoon.card.stability) < 1e-9 && evening.days === afternoon.days, `${evening.card.stability} vs ${afternoon.card.stability}; days ${evening.days} vs ${afternoon.days}`);
  const old = replay("w:sera", [{ at: Date.UTC(2026, 0, 5, 14), skill: "say", grade: "good" }, { at: Date.UTC(2026, 0, 6, 14), skill: "say", grade: "good" }]).strengths.say;
  check("an answer from before days were kept counts by its UTC day", old.days === 2, String(old.days));
}

{
  // A placement counts by its UTC day; a Bogotá evening answer an hour later belongs to the day before: still a sound review.
  let thrown = "";
  try {
    replay("w:posto", [{ at: Date.UTC(2026, 0, 6, 2), skill: "read", grade: "placed", stability: 10 }, { at: Date.UTC(2026, 0, 6, 3), skill: "read", grade: "good", day: "2026-01-05" }]);
  } catch (error) {
    thrown = error.message;
  }
  check("an answer whose day is before its card's (a placement's UTC day) counts as the same day", !thrown, thrown);
}

// The same answers give the same tiers in Bogotá, Ulgii (Khovd time) and Zurich.
if (!process.env.TIERS_CHILD) {
  const here = fileURLToPath(import.meta.url);
  const run = (tz) => {
    try {
      return execFileSync(process.execPath, [here], { env: { ...process.env, TZ: tz, TIERS_CHILD: "1" }, encoding: "utf8" });
    } catch (error) {
      return String(error.stdout ?? error.message);
    }
  };
  const outs = ["America/Bogota", "Asia/Hovd", "Europe/Zurich"].map(run);
  check("the tiers come out the same in Bogotá, Ulgii and Zurich", outs.every((o) => o === outs[0]) && !/FAIL/.test(outs[0]), outs.map((o) => o.split("\n").filter((l) => l.startsWith("FAIL")).join(" | ")).join(" // "));
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

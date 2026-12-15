// The simulated learner behaves as the research describes (scripts/sim/learner.mjs). Each check is proven by a planted mistake:
//   PLANT=spacing   growth no longer depends on how close to forgetting the memory was (must fail)
//   PLANT=guess     a choice can't be right by luck (must fail)
//   PLANT=transfer  recognising helps producing as much as producing helps recognising (must fail)
import { SETTINGS, makeLearner } from "./sim/learner.mjs";

const plant = process.env.PLANT;
const settings = structuredClone(SETTINGS);
if (plant === "spacing") settings.byRecall = false;
if (plant === "guess") settings.guessing = false;
if (plant === "transfer") settings.transfer.read = { ...settings.transfer.read, write: settings.transfer.write.read };

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};
const DAY = 86_400_000;
const t0 = Date.UTC(2026, 0, 1, 12);
const learner = (seed = 1) => makeLearner({ seed, settings });
// The stability of a memory, read back from its recall: R = 0.9^(t/S).
const stability = (one, unit, memory, at) => {
  const r = one.recall(unit, memory, at + DAY);
  return r > 0 && r < 1 ? Math.log(0.9) / Math.log(r) : Infinity;
};

// Forgetting: left alone, a memory falls to 90% after its stability.
{
  const one = learner();
  one.meet("w:ciao", t0);
  const s = stability(one, "w:ciao", "read", t0);
  check("a memory left alone is at 90% after its stability", Math.abs(one.recall("w:ciao", "read", t0 + s * DAY) - 0.9) < 1e-9, String(s));
  check("and lower later", one.recall("w:ciao", "read", t0 + 3 * s * DAY) < 0.9);
}

// Retrieval: a right answer from memory grows a memory more than a right choice.
{
  const a = learner(2);
  const b = learner(2);
  for (const one of [a, b]) one.meet("w:casa", t0);
  const at = t0 + 2 * DAY;
  a.learn("w:casa", "read", at, true, { how: "recall" });
  b.learn("w:casa", "read", at, true, { how: "choice" });
  check("recall from memory grows a memory more than a choice", stability(a, "w:casa", "read", at) > stability(b, "w:casa", "read", at));
}

// Spacing: a right answer near forgetting grows more than one the same hour; the same-hour one still adds a little.
{
  const near = learner(3);
  const soon = learner(3);
  for (const one of [near, soon]) one.meet("w:sole", t0);
  const s0 = stability(near, "w:sole", "write", t0);
  near.learn("w:sole", "write", t0 + s0 * DAY, true);
  soon.learn("w:sole", "write", t0 + 60_000, true);
  const grewNear = stability(near, "w:sole", "write", t0 + s0 * DAY) / s0;
  const grewSoon = stability(soon, "w:sole", "write", t0 + 60_000) / s0;
  check("a right answer near forgetting grows a memory more than one at once", grewNear > 2 * grewSoon, `${grewNear.toFixed(2)} vs ${grewSoon.toFixed(2)}`);
  check("a repeat at once still adds a little", grewSoon > 1, grewSoon.toFixed(3));
}

// Guessing: with nothing remembered, a choice of 4 is right about a quarter of the time, recall never.
{
  const one = learner(4);
  let choice = 0;
  let typed = 0;
  for (let i = 0; i < 4000; i++) {
    const unit = `w:x${i}`;
    if (one.answer(unit, "read", t0, { how: "choice", options: 4 })) choice++;
  }
  const other = learner(5);
  for (let i = 0; i < 1000; i++) if (other.chance(`w:y${i}`, "write", t0) > 0) typed++;
  check("a choice of 4 is right by luck about a quarter of the time", Math.abs(choice / 4000 - 0.25) < 0.03, (choice / 4000).toFixed(3));
  check("nothing typed right that was never met", typed === 0, String(typed));
}

// A miss lowers a memory.
{
  const one = learner(6);
  one.meet("w:mare", t0);
  one.learn("w:mare", "write", t0 + DAY, true);
  const before = stability(one, "w:mare", "write", t0 + DAY);
  one.learn("w:mare", "write", t0 + 5 * DAY, false);
  check("a miss lowers the memory", stability(one, "w:mare", "write", t0 + 5 * DAY) < before);
}

// Transfer: writing a word helps reading it more than reading it helps writing it.
{
  const w = learner(7);
  const r = learner(7);
  for (const one of [w, r]) one.meet("w:libro", t0);
  const at = t0 + 2 * DAY;
  const readBefore = stability(w, "w:libro", "read", at);
  const writeBefore = stability(r, "w:libro", "write", at);
  w.learn("w:libro", "write", at, true);
  r.learn("w:libro", "read", at, true);
  const readGain = stability(w, "w:libro", "read", at) / readBefore;
  const writeGain = stability(r, "w:libro", "write", at) / writeBefore;
  check("writing helps reading more than reading helps writing", readGain > writeGain, `${readGain.toFixed(2)} vs ${writeGain.toFixed(2)}`);
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

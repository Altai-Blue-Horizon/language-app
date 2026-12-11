// A device that hasn't a language of its own learns what the account learned last (study/progress.js followAccount; 10 Dec 2026: Rafael's
// second device, signed in to an account learning Italian, started on the default, Dutch, which our course list doesn't offer, and listed it
// among his languages). Once the device has one, picked there or taken so, what the account learns later never changes it.
//   node scripts/test-follow-account.mjs   (exit 0 = pass)
const memory = new Map();
globalThis.localStorage = { getItem: (k) => (memory.has(k) ? memory.get(k) : null), setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) };

const { followAccount, record } = await import("../public/js/study/progress.js");
const { chosenHere, learning, setLearning } = await import("../public/js/study/learning.js");

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failed++;
};

check("a new device with nothing learned: the default, and no language of its own", learning() === "nl" && !chosenHere() && followAccount() === false, learning());
// What the account learned on another device, as a sync brings it (the rows say their language).
record([{ lang: "it", concept: "it:acqua", outcome: "right" }]);
followAccount();
check("then the account's rows arrive (Italian): the device learns Italian, and keeps it as its own", learning() === "it" && chosenHere(), `${learning()} ${chosenHere()}`);
record([{ lang: "kk", concept: "kk:су", outcome: "right" }]);
followAccount();
check("the account learns Kazakh elsewhere later: this device keeps its own, Italian", learning() === "it", learning());
memory.clear();
setLearning("kk");
check("a device that picked a language keeps it, whatever the account learned last", followAccount() === false && learning() === "kk", learning());

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

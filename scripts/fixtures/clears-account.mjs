// The account's side of clears of study progress (what /api/progress/clears answers), in memory: the rules the app relies on,
// as Lexicommons' server kept them (parked/server/src/progress-clears.ts), for the app's own tests (test-sync.mjs). Our backend
// (the abh-learn plugin) must keep the same rules; this file is their reference until its own tests exist (4 Dec 2026).
//   listClears(user)            the account's clears, oldest first: [{ id, before, at, undone, final }]
//   addClear(user, { id, before })  records one; the same id again gives the one recorded
//   undoClear(user, id)         undoes one within undoDays; one already undone stays so
// A refusal throws an Error with words for the person.

export const CLEAR_LIMITS = {
  undoDays: 7, // Undo of a clear, as long as the devices keep what it took
  settle: 3_600_000, // past Undo's days by this, a clear is final: no Undo can still be on its way, so devices let go
  perAccount: 500,
  ahead: 86_400_000, // a clear may cover up to a day past the server's clock (a device whose clock runs ahead)
};
const DAY = 86_400_000;
const CLEAR_ID = /^[0-9a-f]{16}$/;

/** A new account store: its clears per user, and the functions over them. */
export function clearsAccount() {
  const byUser = new Map(); // user → Map(id → { id, before, at, undone })
  const of = (user) => byUser.get(user) ?? byUser.set(user, new Map()).get(user);
  const shape = (r, now = Date.now()) => ({
    id: r.id,
    before: r.before,
    at: r.at,
    undone: r.undone,
    final: !r.undone && now - r.at > CLEAR_LIMITS.undoDays * DAY + CLEAR_LIMITS.settle,
  });
  return {
    async listClears(user) {
      const now = Date.now();
      return [...of(user).values()].sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).map((r) => shape(r, now));
    },
    async addClear(user, input) {
      const body = input && typeof input === "object" && !Array.isArray(input) ? input : {};
      const id = typeof body.id === "string" ? body.id : "";
      const before = body.before;
      if (!CLEAR_ID.test(id)) throw new Error("id must be 16 lowercase hex characters.");
      const now = Date.now();
      if (typeof before !== "number" || !Number.isInteger(before) || before <= 0 || before > now + CLEAR_LIMITS.ahead) {
        throw new Error("before must be a time (ms), no later than a day from now.");
      }
      const clears = of(user);
      if (clears.has(id)) return shape(clears.get(id));
      if (clears.size >= CLEAR_LIMITS.perAccount) throw new Error(`An account keeps up to ${CLEAR_LIMITS.perAccount} clears.`);
      // Made at the server's time, or at what it covers if that's later, so a clear never covers what came after it.
      const row = { id, before, at: Math.max(now, before), undone: false };
      clears.set(id, row);
      return shape(row);
    },
    async undoClear(user, id) {
      if (!CLEAR_ID.test(id)) throw new Error("That isn't a clear's id.");
      const row = of(user).get(id);
      if (!row) throw new Error("There's no such clear.");
      if (row.undone) return shape(row);
      const now = Date.now();
      if (now - row.at > CLEAR_LIMITS.undoDays * DAY) throw new Error(`A clear can be undone for ${CLEAR_LIMITS.undoDays} days; this one is older.`);
      // Later than the clear, so every device sees the Undo as the newer.
      row.undone = true;
      row.at = Math.max(now, row.at + 1);
      return shape(row);
    },
  };
}

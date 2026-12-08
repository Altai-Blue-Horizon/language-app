// Changes to your own packs, made on this device (Rafael, 7 Dec 2026: question 3, option A). A change pressed in the app is applied
// here with the same check as any other (packs.js savePack), kept with what Undo needs (packs.js keepChange), and reaches your other
// devices through the account's copy (sync.js, kind "packs": the copy with more edits wins), as progress does. Deleting a pack leaves a
// deletion that syncs the same way. Nothing goes through Lexicommons' pack relay (pack-inbox.js), which carried your AI's changes: it is
// parked with the AI (parked/ai) and comes back with it.

import { applyChange, inverseOf, withInverse } from "./pack-authoring.js";
import { changesOf, claimPack, deletePack, keepChange, keptChange, packsAccount, savePack, setPacksAccount, yourPack, yourPacks } from "./packs.js";
import { deviceLabel } from "../lx/device-label.js";

/**
 * The account signed in, for your packs: new ones are its, it syncs its own, and one made before packs had an account (or before
 * sign-in was known here) becomes the first account's to sign in.
 */
export async function startYourPacks(account) {
  if (!account) return;
  setPacksAccount(account);
  for (const record of yourPacks()) if (!record.account) await claimPack(record.id, account);
}

const ours = (record) => Boolean(record && packsAccount() && record.account === packsAccount());

/** Whether a pack of yours goes along with the account's copy, so a change to it reaches your other devices. */
export const packFollowsAccount = (id) => ours(yourPack(id));

/** Who made a change, in words: "Your iPhone, installed app", or another device. */
export function whoMade(source) {
  const [via, ...rest] = String(source ?? "").split(":");
  const name = rest.join(":");
  return via === "device" && name ? `Your ${name}` : "Another device";
}

const changeId = () => `chg_${[...crypto.getRandomValues(new Uint8Array(9))].map((b) => b.toString(16).padStart(2, "0")).join("")}`;

/**
 * A change to a pack of yours, pressed in the app: { kind: "add" | "update" | "remove", items | ids }, with said (what it did, for its
 * history). Resolves to { ok, changeId?, errors? }.
 */
export async function changePack(id, change, said) {
  const here = yourPack(id);
  if (!here) return { ok: false, errors: [{ at: "pack", message: "That pack isn't on this device." }] };
  if (here.account && !ours(here)) return { ok: false, errors: [{ at: "pack", message: "That pack belongs to another account on this device." }] };
  const next = applyChange(here.pack, change);
  if (!next.pack) return { ok: false, errors: next.problems };
  const entry = {
    id: changeId(),
    packId: here.id,
    kind: change.kind,
    said,
    source: `device:${deviceLabel()}`,
    here: true,
    seq: null,
    at: Date.now(),
    outcome: null,
    state: "applying",
    inverse: inverseOf(here.pack, change),
    previous: here.lastChange ?? null,
    errors: [],
    warnings: [],
  };
  // Kept before the pack is touched, so a page that closes mid-change picks up where it was.
  await keepChange(entry);
  const saved = await savePack(next.pack, { by: here.by, change: entry.id });
  if (!saved.ok) {
    await keepChange({ ...entry, outcome: "refused", state: "refused", errors: saved.errors });
    return { ok: false, errors: saved.errors };
  }
  // The recordings as they were, only if this took some away (a rewritten sentence's).
  const manifest = (record) => JSON.stringify(record?.audio?.manifest ?? null);
  const changedAudio = manifest(here) !== manifest(yourPack(here.id));
  await keepChange({ ...entry, outcome: "applied", state: "applied", ...(changedAudio ? { beforeAudio: here.audio?.manifest ?? null } : {}) });
  return { ok: true, changeId: entry.id };
}

/** Puts a pack back as it was before a change. */
async function restore(target, { by }) {
  if (target.inverse) {
    const here = yourPack(target.packId);
    if (!here) return { ok: false, errors: [{ at: "pack", message: "That pack isn't on this device." }] };
    return savePack(withInverse(here.pack, target.inverse), { by, change: target.previous ?? null, audio: target.beforeAudio });
  }
  if (target.before === null) {
    await deletePack(target.packId);
    return { ok: true };
  }
  return savePack(target.before, { by, change: target.previous ?? null, audio: target.beforeAudio });
}

/** Undoes the latest change to a pack of yours, made on this device. Resolves to { ok, error? }. */
export async function undoPackChange(id) {
  const target = await keptChange(id);
  if (!target || target.outcome !== "applied" || target.state !== "applied") return { ok: false, error: "That change can't be undone on this device." };
  const here = yourPack(target.packId);
  if ((here?.lastChange ?? null) !== target.id) return { ok: false, error: "A later change to this pack came after it: undo that one first." };
  const saved = await restore(target, { by: here?.by });
  if (!saved.ok) return { ok: false, error: saved.errors?.[0]?.message ?? "It couldn't be put back." };
  await keepChange({ ...target, state: "undone" });
  return { ok: true };
}

/** Deletes a pack of yours here; signed in, the deletion reaches your other devices through the account's copy. */
export const deleteYourPack = (id) => deletePack(id);

/** The changes a pack took here, newest first, each with whether it can be undone now. */
export async function packChanges(packId) {
  const here = yourPack(packId);
  return (await changesOf(packId))
    .filter((entry) => entry.outcome)
    .map((entry) => ({ ...entry, who: entry.source === `device:${deviceLabel()}` ? "You" : whoMade(entry.source), mine: String(entry.source).startsWith("device:"), canUndo: entry.state === "applied" && entry.kind !== "undo" && entry.kind !== "delete" && (here?.lastChange ?? null) === entry.id }));
}

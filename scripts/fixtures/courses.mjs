// The course files the tests read: ours (packs/, library/), and Lexicommons' other languages (parked/foreign-courses), which the tests of the
// first learning block still study with until that block is replaced (docs/status.md, the launch plan's step 7). The app never reads the second.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "../..");
const PARKED = join(ROOT, "parked/foreign-courses");
const packsIn = (dir) => readdirSync(join(dir, "packs")).filter((name) => name.endsWith(".json"));
const either = (path) => (existsSync(join(ROOT, path)) ? join(ROOT, path) : join(PARKED, path));

/** Every pack's file name (path-nl.json), ours and the parked ones, in order. */
export const packNames = () => [...new Set([...packsIn(ROOT), ...packsIn(PARKED)])].sort();
/** Where a pack's file is. */
export const packFile = (name) => either(`packs/${name}`);
export const readPack = (name) => JSON.parse(readFileSync(packFile(name), "utf8"));
/** Where a library file is (its key: grammar/nl/<version>.json). */
export const libraryFile = (key) => either(`library/${key}`);
/** Lexicommons' own catalog of those files. */
export const parkedSeed = () => JSON.parse(readFileSync(join(PARKED, "library/catalogue-seed.json"), "utf8"));

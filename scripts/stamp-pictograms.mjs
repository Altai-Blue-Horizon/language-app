// Writes each pictogram's hash into public/pictograms/<language>.json and puts its entries in order (a changed file gets a new name on the
// device, so it replaces what's kept there). Run after adding or changing a pictogram or an entry; scripts/test-pictograms.mjs fails if it wasn't.
//   node scripts/stamp-pictograms.mjs
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const DIR = resolve(dirname(new URL(import.meta.url).pathname), "../public/pictograms");
for (const name of readdirSync(DIR).filter((one) => one.endsWith(".json"))) {
  const path = join(DIR, name);
  const list = JSON.parse(readFileSync(path, "utf8"));
  const ids = [...new Set(Object.values(list.units).filter(Boolean).map((entry) => entry.id))].sort((a, b) => a - b);
  list.files = Object.fromEntries(ids.map((id) => [id, createHash("sha256").update(readFileSync(join(DIR, `${id}.png`))).digest("hex").slice(0, 10)]));
  const rows = (entries) => Object.entries(entries).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(",\n");
  const { files, units, ...head } = list;
  writeFileSync(path, `{\n${Object.entries(head).map(([key, value]) => ` ${JSON.stringify(key)}: ${JSON.stringify(value)},\n`).join("")} "files": {\n${rows(files)}\n },\n "units": {\n${rows(units)}\n }\n}\n`);
  console.log(`${name}: ${ids.length} pictograms, ${Object.keys(units).length} words and phrases`);
}

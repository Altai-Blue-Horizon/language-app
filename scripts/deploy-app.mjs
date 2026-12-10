// Puts the app (public/) on a server by FTPS, as GitHub Actions does after every test passed (.github/workflows/tests.yml).
// Only what changed since the last deploy goes up (scripts/deploy-plan.mjs), with the service worker last; files the app no
// longer has are removed; the server's rules for the app (scripts/deploy/<target>.htaccess) go up as its .htaccess. The list
// of what is there now (.deploy-manifest.json) goes up at the very end, so a deploy that stops halfway is finished by the next.
// curl only (on every runner; no third-party action). The password comes from the environment and is never printed.
//
//   FTP_USER=… FTP_PASSWORD=… node scripts/deploy-app.mjs <target>      target: app-test (the staging app)
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MANIFEST_NAME, manifestOf, planDeploy } from "./deploy-plan.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "wphost1.itools.mn";
// Each target: its address (the check at the end reads the app back from it) and its server rules.
const TARGETS = {
  "app-test": { address: "http://app-test.altai-blue-horizon.org", htaccess: "scripts/deploy/app-test.htaccess" },
};

const target = TARGETS[process.argv[2]];
if (!target) {
  console.error(`Usage: FTP_USER=… FTP_PASSWORD=… node scripts/deploy-app.mjs <${Object.keys(TARGETS).join("|")}>`);
  process.exit(2);
}
const { FTP_USER, FTP_PASSWORD } = process.env;
if (!FTP_USER || !FTP_PASSWORD) {
  console.error("FTP_USER and FTP_PASSWORD must be set (GitHub secrets).");
  process.exit(2);
}

const temp = mkdtempSync(join(tmpdir(), "deploy-"));
const netrc = join(temp, "netrc");
writeFileSync(netrc, `machine ${HOST} login ${FTP_USER} password ${FTP_PASSWORD}\n`, { mode: 0o600 });
const CURL = ["--ipv4", "--connect-timeout", "30", "--ssl-reqd", "--netrc-file", netrc, "--silent", "--show-error"];
const url = (path) => `ftp://${HOST}/${path.split("/").map(encodeURIComponent).join("/")}`;
const curl = (args) => execFileSync("curl", [...CURL, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });

try {
  // What should be there: the app's files, and its server rules as .htaccess.
  const sources = {};
  const local = manifestOf(join(ROOT, "public"));
  for (const path of Object.keys(local)) sources[path] = join(ROOT, "public", path);
  const rules = readFileSync(join(ROOT, target.htaccess));
  local[".htaccess"] = createHash("sha256").update(rules).digest("hex");
  sources[".htaccess"] = join(ROOT, target.htaccess);

  // What the last deploy left (none the first time: curl's 78 is "no such file").
  const got = spawnSync("curl", [...CURL, "--fail", url(MANIFEST_NAME)], { encoding: "utf8", maxBuffer: 64 << 20 });
  let remote = null;
  if (got.status === 0) remote = JSON.parse(got.stdout).files;
  else if (got.status !== 78) throw new Error(`Couldn't read the last deploy's list (curl ${got.status}): ${got.stderr.trim()}`);
  console.log(remote ? `The server has ${Object.keys(remote).length} files from the last deploy.` : "No earlier deploy here: everything goes up.");

  const { upload, remove } = planDeploy(local, remote);
  // The server rules first, so every file is served by them from the start.
  const order = upload.includes(".htaccess") ? [".htaccess", ...upload.filter((path) => path !== ".htaccess")] : upload;
  console.log(`To upload: ${order.length}; to remove: ${remove.length}.`);

  if (order.length) {
    // One curl for all of them: one connection, in this order, stopping at the first failure.
    const config = join(temp, "uploads.conf");
    writeFileSync(config, order.map((path) => `upload-file = "${sources[path]}"\nurl = "${url(path)}"\n`).join(""));
    curl(["--fail", "--fail-early", "--ftp-create-dirs", "--config", config]);
    console.log(`Uploaded ${order.length} files${order.length <= 20 ? `: ${order.join(", ")}` : ""}.`);
  }
  // Removed after the uploads, in batches; a file already gone is fine ("*").
  for (let i = 0; i < remove.length; i += 100) {
    const commands = remove.slice(i, i + 100).flatMap((path) => ["-Q", `*DELE ${path}`]);
    curl(["--fail", "--list-only", ...commands, `ftp://${HOST}/`]);
  }
  if (remove.length) console.log(`Removed: ${remove.join(", ")}.`);

  // The list of what is there now, last.
  const list = join(temp, "manifest.json");
  writeFileSync(list, JSON.stringify({ commit: process.env.GITHUB_SHA ?? null, files: local }, null, 1));
  curl(["--fail", "-T", list, url(MANIFEST_NAME)]);

  // The address serves this deploy's service worker.
  const served = execFileSync("curl", ["--silent", "--fail", "--max-time", "30", `${target.address}/sw.js`]);
  const servedHash = createHash("sha256").update(served).digest("hex");
  if (servedHash !== local["sw.js"]) throw new Error(`${target.address}/sw.js isn't the one just uploaded.`);
  console.log(`Deployed: ${target.address}/app/`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

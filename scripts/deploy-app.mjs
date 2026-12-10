// Puts the app (public/) or its server part (plugin/abh-learn/) on a server by FTPS, as GitHub Actions does after every test
// passed (.github/workflows/tests.yml). Each FTP account reaches one folder only. Only what changed since the last deploy goes
// up (scripts/deploy-plan.mjs), with the files that load the rest last; files no longer there are removed; a target's own
// server files (scripts/deploy/) go up beside them. The list of what is there now (.deploy-manifest.json) goes up at the very
// end, so a deploy that stops halfway is finished by the next. curl only (on every runner; no third-party action). The
// password comes from the environment and is never printed.
//
//   FTP_USER=… FTP_PASSWORD=… node scripts/deploy-app.mjs <target>
//   targets: app-test (the staging app, at app-test.altai-blue-horizon.org)
//            learn-test (the plugin on the test site's WordPress, new.altai-blue-horizon.org, which app-test's /api/ uses)
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_LAST, MANIFEST_NAME, manifestOf, planDeploy } from "./deploy-plan.mjs";
import { writeLibrary } from "./build-library.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "wphost1.itools.mn";
// Each target: what goes up (source), its own server files (extra: name on the server → file here), what goes last, files an
// earlier version left that must go (leftovers), and an address that must then serve a file just uploaded.
const TARGETS = {
  "app-test": {
    source: "public",
    extra: { ".htaccess": "scripts/deploy/app-test.htaccess", "api.php": "scripts/deploy/app-test-api.php" },
    // The courses (scripts/build-library.mjs) at /library/: staging may hold packs still waiting for their native-speaker check.
    library: { live: false },
    // The catalog after the packs it names, then the app.
    last: ["library/catalogue.json", ...APP_LAST],
    leftovers: ["deploy-check.txt"],
    check: { url: "https://app-test.altai-blue-horizon.org/sw.js", file: "sw.js" },
  },
  "learn-test": {
    source: "plugin/abh-learn",
    extra: {},
    // The plugin's main file last: until it changes, the old one runs with its own files.
    last: ["abh-learn.php"],
    // The old beta plugin's (website repository, parked/old-app/abh-learn/); its tables stay in the database untouched.
    leftovers: ["admin.php", "content.php", "seed-content.json"],
  },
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
const CURL = ["--ipv4", "--connect-timeout", "30", "--retry", "3", "--retry-delay", "10", "--retry-all-errors", "--ssl-reqd", "--netrc-file", netrc, "--silent", "--show-error"];
const url = (path) => `ftp://${HOST}/${path.split("/").map(encodeURIComponent).join("/")}`;
const curl = (args) => execFileSync("curl", [...CURL, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });

try {
  // What should be there: the target's files, and its own server files.
  const sources = {};
  const local = manifestOf(join(ROOT, target.source));
  for (const path of Object.keys(local)) sources[path] = join(ROOT, target.source, path);
  if (target.library) {
    const built = join(temp, "library");
    await writeLibrary(built, target.library);
    const files = manifestOf(built);
    for (const [path, hash] of Object.entries(files)) {
      local[`library/${path}`] = hash;
      sources[`library/${path}`] = join(built, path);
    }
    console.log(`The library: ${Object.keys(files).length} files.`);
  }
  for (const [path, file] of Object.entries(target.extra)) {
    local[path] = createHash("sha256").update(readFileSync(join(ROOT, file))).digest("hex");
    sources[path] = join(ROOT, file);
  }

  // What the last deploy left (none the first time: curl's 78 is "no such file").
  const got = spawnSync("curl", [...CURL, "--fail", url(MANIFEST_NAME)], { encoding: "utf8", maxBuffer: 64 << 20 });
  let remote = null;
  if (got.status === 0) remote = JSON.parse(got.stdout).files;
  else if (got.status !== 78) throw new Error(`Couldn't read the last deploy's list (curl ${got.status}): ${got.stderr.trim()}`);
  console.log(remote ? `The server has ${Object.keys(remote).length} files from the last deploy.` : "No earlier deploy here: everything goes up.");

  const { upload, remove } = planDeploy(local, remote, target.last);
  // Leftovers are asked to go every time (a file already gone is fine), so one missed once still goes.
  for (const path of target.leftovers) if (!(path in local) && !remove.includes(path)) remove.push(path);
  // The server rules first, so every file is served by them from the start.
  const order = upload.includes(".htaccess") ? [".htaccess", ...upload.filter((path) => path !== ".htaccess")] : upload;
  console.log(`To upload: ${order.length}; to remove: ${remove.length}.`);

  // In batches of 200, six at a time; after each batch the list on the server says what is there, so a deploy that is
  // stopped (time limit, lost connection) picks up where it stopped. The files that load the rest go up at the end, one by
  // one, in their order.
  const list = join(temp, "manifest.json");
  const there = { ...(remote ?? {}) };
  const writeList = (files) => {
    writeFileSync(list, JSON.stringify({ commit: process.env.GITHUB_SHA ?? null, files }, null, 1));
    curl(["--fail", "-T", list, url(MANIFEST_NAME)]);
  };
  const send = (paths, parallel) => {
    const config = join(temp, "uploads.conf");
    writeFileSync(config, paths.map((path) => `upload-file = "${sources[path]}"\nurl = "${url(path)}"\n`).join(""));
    curl(["--fail", "--fail-early", "--ftp-create-dirs", ...(parallel ? ["--parallel", "--parallel-max", "6"] : []), "--config", config]);
    for (const path of paths) there[path] = local[path];
  };
  const early = order.filter((path) => !target.last.includes(path));
  const late = order.filter((path) => target.last.includes(path));
  const started = Date.now();
  for (let i = 0; i < early.length; i += 200) {
    send(early.slice(i, i + 200), true);
    writeList(there);
    console.log(`Uploaded ${Math.min(i + 200, early.length)} of ${order.length} (${Math.round((Date.now() - started) / 1000)} s).`);
  }
  if (late.length) send(late, false);
  if (order.length) console.log(`Uploaded ${order.length} files${order.length <= 20 ? `: ${order.join(", ")}` : ""}.`);
  // Removed after the uploads, in batches; a file already gone is fine ("*").
  for (let i = 0; i < remove.length; i += 100) {
    const commands = remove.slice(i, i + 100).flatMap((path) => ["-Q", `*DELE ${path}`]);
    curl(["--fail", "--list-only", ...commands, `ftp://${HOST}/`]);
  }
  if (remove.length) console.log(`Removed: ${remove.join(", ")}.`);

  // The list of what is there now, last.
  writeList(local);

  // The address serves what was just uploaded.
  if (target.check) {
    const served = execFileSync("curl", ["--silent", "--fail", "--max-time", "30", target.check.url]);
    if (createHash("sha256").update(served).digest("hex") !== local[target.check.file]) throw new Error(`${target.check.url} isn't the one just uploaded.`);
  }
  console.log(`Deployed: ${process.argv[2]}${remote ? "" : " (first deploy)"}.`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

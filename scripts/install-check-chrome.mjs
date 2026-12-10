// Installs the one Chrome that checks run on: Chrome for Testing, at the version quiet-browser.mjs pins, under
// ~/.local/share/chrome-for-testing/, outside the app and any copy of it, so every session's checks find the same browser
// and it survives restarts. No install script runs: it downloads Google's zip, checks its hash against the one pinned here,
// unpacks it, confirms the bundle id and version, and only then moves it into place. Google doesn't sign Chrome for Testing
// (it's ad hoc, with no team), so the hash is what ties this to the zip first downloaded from Google's bucket on 4 Nov 2026.
//   node scripts/install-check-chrome.mjs
// On Linux (10 Dec 2026: GitHub Actions) it installs Google's linux64 zip the same way: hash, unpack, and its chrome must say
// "Google Chrome for Testing <version>" before it moves into place (~/.local/share/chrome-for-testing/<version>/chrome-linux64).
// To move to a new version: change CHECK_CHROME_VERSION in quiet-browser.mjs, empty ZIP_SHA256 here, run it, and pin the hash
// it prints.
// It's a browser, so once a check has run it, macOS lists "Google Chrome for Testing" under Open With for links, HTML and PDFs.
// The defaults don't change: links and HTML still open in the owner's Chrome, PDFs in Preview.
// To remove it, run this, then delete ~/.local/share/chrome-for-testing (browser checks then refuse until it's installed again):
//   /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -u \
//     ~/.local/share/chrome-for-testing/*/chrome-mac-arm64/Google\ Chrome\ for\ Testing.app

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { CHECK_CHROME_APP, CHECK_CHROME_BUNDLE, CHECK_CHROME_HOME, CHECK_CHROME_IS, CHECK_CHROME_VERSION, ON_MAC, checkChromeAt, chromeExecutable, chromeIdentity } from "./quiet-browser.mjs";

// The zip each platform's build comes in, and its pinned hash (empty: print it on the first install, then pin it here).
const BUILDS = {
  "darwin-arm64": { folder: "mac-arm64", sha256: "8bc590d1b1acac042a000234c768f31830f25a3983a83ed5e067114c87c4cad1" },
  "linux-x64": { folder: "linux64", sha256: "b711c720f774be355197f32edf37e0651418ba036d92446ee2da19ac017540a7" },
};
const BUILD = BUILDS[`${process.platform}-${process.arch}`];
if (!BUILD) throw new Error("Only Apple Silicon Macs and Linux on x64 have a pinned build here.");
const ZIP_SHA256 = BUILD.sha256;
const URL = `https://storage.googleapis.com/chrome-for-testing-public/${CHECK_CHROME_VERSION}/${BUILD.folder}/chrome-${BUILD.folder}.zip`;
if (existsSync(CHECK_CHROME_APP)) {
  checkChromeAt(CHECK_CHROME_APP);
  console.log(`Already installed: ${CHECK_CHROME_APP}`);
  process.exit(0);
}

mkdirSync(CHECK_CHROME_HOME, { recursive: true });
const temp = mkdtempSync(join(CHECK_CHROME_HOME, ".installing-"));
try {
  const zip = join(temp, `chrome-${BUILD.folder}.zip`);
  console.log(`Downloading ${URL}`);
  execFileSync("/usr/bin/curl", ["-fsSL", "--retry", "3", "-o", zip, URL], { stdio: "inherit" });
  const hash = createHash("sha256").update(readFileSync(zip)).digest("hex");
  console.log(`sha256 ${hash}`);
  if (ZIP_SHA256 && hash !== ZIP_SHA256) throw new Error(`The zip's hash isn't the pinned one (${ZIP_SHA256}).`);

  const unpacked = join(temp, "unpacked");
  if (!ON_MAC) {
    execFileSync("unzip", ["-q", zip, "-d", unpacked]);
    const said = chromeIdentity(chromeExecutable(join(unpacked, "chrome-linux64")));
    if (said !== CHECK_CHROME_IS) throw new Error(`Its chrome says it's ${said}.`);
    mkdirSync(dirname(CHECK_CHROME_APP), { recursive: true });
    renameSync(join(unpacked, "chrome-linux64"), CHECK_CHROME_APP);
    checkChromeAt(CHECK_CHROME_APP);
    console.log(`Installed ${CHECK_CHROME_APP}`);
  } else {
    execFileSync("/usr/bin/ditto", ["-x", "-k", zip, unpacked]);
    const app = join(unpacked, "chrome-mac-arm64/Google Chrome for Testing.app");
    const plist = join(app, "Contents/Info.plist");
    const read = (key) => execFileSync("/usr/bin/plutil", ["-extract", key, "raw", "-o", "-", plist], { encoding: "utf8" }).trim();
    if (read("CFBundleIdentifier") !== CHECK_CHROME_BUNDLE) throw new Error(`Its bundle id is ${read("CFBundleIdentifier")}.`);
    if (read("CFBundleShortVersionString") !== CHECK_CHROME_VERSION) throw new Error(`It's version ${read("CFBundleShortVersionString")}.`);
    // A quarantined app would put a Gatekeeper dialog on the owner's screen the first time a check launched it.
    if (execFileSync("/usr/bin/xattr", [app], { encoding: "utf8" }).includes("com.apple.quarantine")) throw new Error("It's quarantined.");

    mkdirSync(dirname(dirname(CHECK_CHROME_APP)), { recursive: true });
    renameSync(join(unpacked, "chrome-mac-arm64"), dirname(CHECK_CHROME_APP));
    checkChromeAt(CHECK_CHROME_APP);
    console.log(`Installed ${CHECK_CHROME_APP}`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

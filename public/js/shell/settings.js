// The profile and the settings: a menu (titled Profile: your name, your language, the Vocabulary hub's sizes, then the rest), and a page for
// each part of it (some with pages of their own):
//   #settings                        the menu
//   #settings/account                name, ways to sign in (passkeys, Google, GitHub), sign out
//   #settings/appearance[/<page>]    animations, the theme (built-in or yours), text and layout; then the theme in
//                                    use's colors · css · images; themes (yours, import, recent looks) and
//                                    themes/<id> (one of yours); flags (every flag's theme). (#settings/appearance/customize, the old single page,
//                                    opens the menu; #settings/appearance/share opens themes.)
//   #settings/study/voices · speaking  the voices and speaking (from Sound and speech; #settings/study/say opens Speaking)
//   #settings/voice                  Sound and speech: voices, speaking (Say it's options too), sound effects, saying the words you tap
//   #settings/downloads              what's downloaded on this device, each with its size and Remove (settings-downloads.js)
//   #settings/install[/<id>]         Add to Home Screen: this device's steps, or any device's (settings-install.js), from About
//   #settings/admin                  an admin's: the first run, the sound test, the design system
//   #settings/report                 Report a bug: what happened, a screenshot, and what goes along, shown (settings-report.js)
//   #settings/language · ai · sync (Sync across devices) · data · about
// Every value from the server goes in as text, never as HTML.

import { startRegistration } from "/vendor/simplewebauthn/index.js";
import * as ui from "../lx/ui.js";
import { el } from "../lx/ui.js";
import { icon } from "../lx/icons.js";
import { SIGN_IN_WAYS } from "../lx/brands.js";
import * as theme from "../lx/theme.js";
import { flagPicker, statusLine, themePicker } from "../lx/appearance.js";
import { lookToast } from "./look-watch.js";
import { allEvidence, clearedProgress, clearProgress, UNDO_CLEAR_DAYS, undoClear } from "../study/progress.js";
import { clearPacks, packsOff, yourPacks } from "../study/packs.js";
import { bankExport, clearBanks } from "../read/bank.js";
import { streakExport } from "../study/done.js";
import { emailPage, emailRows } from "./settings-email.js";
import { installAboutRow, installSettings } from "./settings-install.js";
import { getStudySettings, resetStudySettings, setStudySetting } from "../study/settings.js";
import { currentVoiceName } from "../study/voice.js";
import { engineName, speakingSettings, voicesSettings } from "./settings-voice.js";
import { setSoundEffects } from "../lx/sound.js";
import { t } from "../lx/i18n.js";
import { BATCH_SIZES } from "../vocab/learn.js";
import { REVIEW_SIZES } from "../vocab/reviews.js";
import { batchSize, choose, reviewSize } from "../vocab/settings.js";
import { themeLabel } from "../lx/theme-names.js";
import { reportPage } from "./settings-report.js";
import { downloadsPage } from "./settings-downloads.js";
import { languageSettings } from "./settings-language.js";
import { learning, learningName } from "../study/learning.js";
import * as sync from "/js/sync.js";
import { api, del, forgetMe, post, whoAmI } from "./api.js";
import { openWelcome } from "./welcome.js";
import { newVersionReady, onNewVersionReady, reloadIntoNewVersion, runningVersion } from "./new-version.js";

/** The version running: what the page's own script was asked for. */
const appVersion = () => {
  const v = runningVersion();
  return v ? `v${v}` : "This copy";
};

export const when = (ms) => (ms ? new Date(ms < 1e12 ? ms * 1000 : ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "never");
export const bytes = (n) => (n == null ? "" : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

export function message() {
  const node = el("p", { class: "lx-small lx-settings-message", role: "status" });
  node.say = (text, meaning) => {
    node.replaceChildren(meaning ? icon(meaning === "wrong" ? "cross" : "check") : "", text);
    node.setAttribute("data-tone", meaning ?? "");
  };
  return node;
}

export function copyButton(text) {
  const b = ui.button("Copy", {
    size: "sm",
    icon: "copy",
    onclick: async () => {
      await navigator.clipboard.writeText(text());
      b.lastChild.textContent = "Copied";
      setTimeout(() => (b.lastChild.textContent = "Copy"), 1400);
    },
  });
  return b;
}

/** A row that does something destructive: the first press asks, a second within a few seconds does it. */
export function twoStepRow({ icon: iconName, title, sub, confirm, action, variant }) {
  let armed = null;
  let row = null;
  const item = ui.listRow({
    icon: iconName,
    title,
    sub,
    variant,
    trailing: el("span"),
    onclick: async () => {
      const titleNode = row.querySelector(".lx-row-title");
      if (!armed) {
        titleNode.textContent = confirm;
        row.setAttribute("data-armed", "");
        armed = setTimeout(() => {
          armed = null;
          titleNode.textContent = title;
          row.removeAttribute("data-armed");
        }, 5000);
        return;
      }
      clearTimeout(armed);
      armed = null;
      titleNode.textContent = title;
      row.removeAttribute("data-armed");
      await action();
    },
  });
  row = item.querySelector('[data-part="list-row"]');
  return item;
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = el("a", { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** A row that opens a sheet of words: what a page has to say, out of the way until it's wanted. */
export function wordsRow(title, ...words) {
  return ui.listRow({
    title,
    opens: "sheet",
    onclick: () => {
      const sheet = ui.sheetLayer({ label: title });
      sheet.lxBody.append(el("div", { class: "lx-stack lx-sheet-words" }, el("h2", { class: "lx-sheet-title" }, title), ...words.map((text) => el("p", {}, text))));
      sheet.lxOpen();
    },
  });
}

export const emptyRow = (text) => el("li", { part: "list-row", class: "lx-row-empty" }, el("span", { class: "lx-row-text lx-muted" }, text));
// A group named as a choice is (its words over what's in it, no heading): see ui.namedGroup.
export const labelled = (label, ...children) => el("section", { class: "lx-group", "aria-label": label }, el("p", { class: "lx-choice-title" }, label), ...children);

// ---------- the menu ----------

// The menu as last drawn, by what it shows: drawn again with nothing changed (Settings' tab come back to), it stays as it is. Built again, every
// row was a new node, and WebKit drew the language's new flag empty for a frame or two (7 Nov 2026).
const drawnMenu = new WeakMap(); // page → key
function menu(page, ctx) {
  // A ready-made theme by the name it stands alone by ("Japan's flag": lx/theme-names.js).
  const inUseNow = theme.themeInUse();
  const themeName = inUseNow.kind === "built-in" ? themeLabel(inUseNow.id, inUseNow.name) : inUseNow.name;
  const view = {
    title: t("study.vocab.profile"),
    // Back to the tab you came from (tab: a wide screen's sidebar has every tab and Settings, so it hides this pill there: shell.css).
    get back() {
      return { href: ctx.lastTab, label: ctx.lastTabName, tab: true };
    },
    refresh: () => menu(page, ctx),
  };
  const key = JSON.stringify([ctx.me.user.name, learning(), learningName(), themeName, document.documentElement.lang]);
  if (drawnMenu.get(page) === key && page.childElementCount) return view;
  drawnMenu.set(page, key);
  const adminGroup = ui.group(null, [
    ui.listRow({ symbol: "info-q", icon: "info", title: "About", href: "#settings/about" }),
    // Something went wrong: written here, with what goes along shown first (shell/settings-report.js).
    ui.listRow({ symbol: "bug-q", icon: "help", title: t("settings.report.title"), href: "#settings/report" }),
  ]);
  page.replaceChildren(
    ui.pageTitle(t("study.vocab.profile")),
    el("ul", { part: "list", class: "lx-settings-you" }, el("li", { class: "lx-row-item" }, el("a", { part: "list-row", href: "#settings/account", class: "lx-profile-row" }, ui.avatar(ctx.me.user.name), el("span", { class: "lx-row-text" }, el("span", { class: "lx-row-title" }, ctx.me.user.name)), icon("chevron")))),
    // The root (6 Nov audit): what you're learning; how you study; how it looks; what's on this phone and yours; About, and Admin for an
    // admin. Grouped by space, no headings. Packs live on Study, Add to Home Screen in About. (The AI's row is parked with it: parked/ai.)
    ui.group(null, [ui.listRow({ symbol: "globe-q", icon: "globe", title: "Language", value: [ui.languageFlag(learning()), learningName()], href: "#settings/language" })]),
    // The Vocabulary hub's sizes (strategy, "The first launch"; mockup "Profile and settings", 15 Dec 2026): chosen here, kept on this device.
    ui.group(t("study.vocab.title"), [
      ui.choiceRow({ title: t("study.vocab.batchSetting"), options: BATCH_SIZES.map((n) => [n, String(n)]), value: batchSize(), onchange: (batch) => choose({ batch }) }),
      ui.choiceRow({ title: t("study.vocab.reviewSetting"), options: REVIEW_SIZES.map((n) => [n, n === Infinity ? t("study.vocab.all") : String(n)]), value: reviewSize(), onchange: (review) => choose({ review }) }),
    ]),
    ui.group(null, [ui.listRow({ symbol: "speaker", icon: "speaker", title: "Sound and speech", href: "#settings/voice" })]),
    ui.group(null, [ui.listRow({ symbol: "palette-q", icon: "palette", title: "Appearance", value: themeName, href: "#settings/appearance" })]),
    ui.group(null, [
      ui.listRow({ symbol: "download-q", icon: "download", title: t("settings.downloads.title"), href: "#settings/downloads" }),
      syncRow(),
      ui.listRow({ symbol: "data-q", icon: "download", title: "Your data", href: "#settings/data" }),
    ]),
    adminGroup,
  );
  // Admin, for an admin only (their own section: the first run, the sound test, the design system).
  whoAmI()
    .then((me) => {
      if (me?.roles?.includes("admin") && adminGroup.isConnected) adminGroup.querySelector("ul")?.append(ui.listRow({ symbol: "key-q", icon: "key", title: "Admin", href: "#settings/admin" }));
    })
    .catch(() => {});
  // The tab's own page is kept while you're elsewhere (main.js): what its rows say is read again when it's shown, and drawn again if it changed.
  return view;
}

// ---------- Sound and speech ----------

function voiceMenu(page) {
  const s = getStudySettings();
  page.replaceChildren(
    ui.pageTitle("Sound and speech"),
    ui.group(null, [
      ui.listRow({ title: "Voices", value: currentVoiceName() ?? "None here", href: "#settings/study/voices" }),
      ui.listRow({ title: "Speaking", value: engineName(), href: "#settings/study/speaking" }),
      ui.switchRow({ title: "Sound effects", checked: s.sound?.effects !== false, onchange: (on) => setSoundEffects(on) }),
      ui.switchRow({ title: "Say the words you tap", checked: s.listening.tapWords, onchange: (on) => setStudySetting("listening.tapWords", on) }),
    ]),
  );
  return { title: "Sound and speech" };
}

// ---------- Account ----------

/** Settings' Sync row: your progress is with your account wherever the site keeps its copy (sync.js ACCOUNT_STORE). */
const syncRow = () => {
  const account = sync.syncTargets().some((t) => t.id === sync.ACCOUNT_STORE);
  return ui.listRow({ symbol: "cloud-q", icon: "cloud", title: "Sync across devices", value: account ? "Your account" : "Off", href: "#settings/sync" });
};

const PROVIDER_NAMES = { google: "Google", github: "GitHub", apple: "Apple" };

// What the server says after adding Google or GitHub here (/login/<provider>/callback → #settings/account?signin=…).
const SIGNIN_RESULTS = {
  added: [(n) => `${n} added. You can sign in with it now.`, "right"],
  already: [(n) => `That ${n} account is already one of your ways to sign in.`, "right"],
  taken: [(n) => `That ${n} account signs in to another ${t("core.appName")} account, so it can't be added here. Remove it there first.`, "wrong"],
  cancelled: [(n) => `You canceled adding ${n}.`, "wrong"],
  expired: [() => "That took too long, or was started in another tab. Try again.", "wrong"],
  provider: [(n) => `${n} didn't answer as expected. Try again.`, "wrong"],
  unavailable: [(n) => `Adding ${n} isn't available right now.`, "wrong"],
  busy: [() => "Too many attempts. Wait a minute, then try again.", "wrong"],
  "signed-out": [() => "You were signed out partway. Try again.", "wrong"],
};

/** A brand's mark (Google's G, GitHub's mark) as a row icon. Fixed markup from brands.js, never server text. */
function wayMark(way) {
  const holder = el("span", { class: "lx-row-icon lx-sign-in-mark" });
  holder.innerHTML = SIGN_IN_WAYS[way].mark;
  return holder;
}

/** A Remove button that asks first: the first press arms it, a second within five seconds removes. */
function removeButton(what, action) {
  let armed = null;
  const button = ui.button("Remove", {
    variant: "fade",
    size: "sm",
    onclick: async () => {
      if (!armed) {
        button.textContent = "Press to remove";
        button.setAttribute("aria-label", `Press again to remove ${what}`);
        armed = setTimeout(() => {
          armed = null;
          button.textContent = "Remove";
          button.removeAttribute("aria-label");
        }, 5000);
        return;
      }
      clearTimeout(armed);
      armed = null;
      await action();
    },
  });
  button.setAttribute("aria-label", `Remove ${what}`);
  return button;
}

/** Leaves for Google or GitHub to add it to this account (a form post, as on the sign-in page). */
function addProvider(provider) {
  const form = el(
    "form",
    { method: "post", action: `/login/${provider}`, hidden: true },
    el("input", { type: "hidden", name: "intent", value: "link" }),
    el("input", { type: "hidden", name: "next", value: "/app/#settings/account" }),
  );
  document.body.append(form);
  form.submit();
}

const listOfWays = (names) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

function account(page, ctx, params = {}) {
  const msg = message();
  const youName = el("span", { class: "lx-row-title" }, ctx.me.user.name);
  const youAvatar = el("span", { class: "lx-you-avatar" }, ui.avatar(ctx.me.user.name, { size: "lg" }));
  // Your name: a press away, in a sheet, because it's rarely changed.
  const changeName = () => {
    const field = el("input", { part: "text-field", value: youName.textContent, maxlength: 40, "aria-label": "Your name", autocomplete: "nickname" });
    const sheet = ui.sheetLayer({ label: "Your name" });
    const said = message();
    const save = ui.button("Save", {
      variant: "go",
      block: true,
      onclick: async () => {
        try {
          const { user } = await post("/api/me", { name: field.value });
          ctx.setUser(user);
          youName.textContent = user.name;
          youAvatar.replaceChildren(ui.avatar(user.name, { size: "lg" }));
          sheet.lxClose();
          msg.say("Name saved", "right");
        } catch (error) {
          said.say(error.message, "wrong");
        }
      },
    });
    sheet.lxBody.append(el("div", { class: "lx-stack" }, el("h2", { class: "lx-sheet-title" }, "Your name"), field, el("p", { class: "lx-small lx-muted" }, "Only you see it, on your account."), said, save));
    sheet.lxOpen();
  };

  const list = el("ul", { part: "list" });
  const note = el("p", { part: "group-note" });
  const render = (me) => {
    const passkeys = me.passkeys ?? [];
    const signins = me.signins ?? [];
    const ready = me.providers ?? {};
    const count = passkeys.length + signins.length;
    const remove = (what, path) =>
      removeButton(what, async () => {
        try {
          await del(path);
          render(await api("/api/me"));
          msg.say(`${what[0].toUpperCase()}${what.slice(1)} removed`, "right");
        } catch (error) {
          msg.say(error.message, "wrong");
        }
      });
    list.replaceChildren(
      ...passkeys.map((p) =>
        ui.listRow({
          title: p.synced ? "Synced passkey" : "Passkey on one device",
          sub: `Last used ${when(p.lastUsedAt)}`,
          trailing: count > 1 ? remove("this passkey", `/api/auth/ways/passkey/${encodeURIComponent(p.id)}`) : undefined,
        }),
      ),
      ...signins.map((s) =>
        el(
          "li",
          { part: "list-row" },
          wayMark(s.provider),
          el(
            "span",
            { class: "lx-row-text" },
            el("span", { class: "lx-row-title" }, PROVIDER_NAMES[s.provider] ?? s.provider),
            el("span", { class: "lx-row-sub" }, s.label || `Last used ${when(s.lastUsedAt)}`),
          ),
          count > 1 ? remove(PROVIDER_NAMES[s.provider] ?? "this sign-in", `/api/auth/ways/${s.provider}/${encodeURIComponent(s.subject)}`) : null,
        ),
      ),
      ui.listRow({
        title: "Add a passkey on this device",
        trailing: el("span"),
        onclick: async () => {
          try {
            const options = await post("/api/auth/passkeys/options");
            const response = await startRegistration({ optionsJSON: options });
            await post("/api/auth/passkeys/verify", response);
            render(await api("/api/me"));
            msg.say("Passkey added", "right");
          } catch (error) {
            msg.say(error?.name === "InvalidStateError" ? "This device already has a passkey for your account." : error?.name === "NotAllowedError" ? "The passkey prompt was closed before it finished." : error.message, "wrong");
          }
        },
      }),
      ...["google", "github", "apple"]
        .filter((p) => ready[p] && !signins.some((s) => s.provider === p))
        .map((p) => {
          const item = ui.listRow({ title: `Add ${PROVIDER_NAMES[p]}`, trailing: el("span"), onclick: () => addProvider(p) });
          item.querySelector('[data-part="list-row"]').prepend(wayMark(p));
          return item;
        }),
    );
    note.textContent = count <= 1 ? "This is your only way to sign in. Add another, so you can still get in if you lose this one." : "";
    note.hidden = count > 1;
    note.toggleAttribute("data-nudge", count <= 1);
  };
  render(ctx.me);

  const result = SIGNIN_RESULTS[params.signin];
  if (result) {
    const [words, meaning] = result;
    msg.say(words(PROVIDER_NAMES[params.with] ?? "That account"), meaning);
    // Said once: a reload or Back doesn't say it again.
    history.replaceState(history.state, "", "#settings/account");
  }

  page.replaceChildren(
    ui.pageTitle("Account"),
    el("ul", { part: "list", class: "lx-settings-you" }, el("li", { class: "lx-row-item" }, el("button", { part: "list-row", type: "button", class: "lx-profile-row", "aria-label": "Change your name", "aria-haspopup": "dialog", "data-opens": "sheet", onclick: changeName }, youAvatar, el("span", { class: "lx-row-text" }, youName)))),
    // The ways to sign in: their rows say what they are, so no heading (a screen reader is told).
    el("section", { class: "lx-group lx-ways", "aria-label": "Ways to sign in" }, list, note, msg),
    ...emailRows(ctx.me),
    ui.group(null, [
      ui.listRow({
        title: "Sign out",
        trailing: el("span"),
        onclick: async () => {
          await post("/api/auth/logout");
          // Signed out: an offline start no longer starts as you (api.js whoAmI).
          forgetMe();
          location.assign("/login?signedout=1");
        },
      }),
    ]),
    deleteAccountGroup(msg),
  );
  return { title: "Account" };
}

// ---------- Appearance ----------

function appearance(page) {
  const s = theme.getSettings();
  const status = statusLine();
  // Tinta by the Theme label: a new theme spreads from under it as it shakes itself (themePicker).
  const tinta = ui.character({ size: 48, hidden: true });
  const picker = themePicker({ say: status.say, tinta });
  const choice = (name) => ui.choiceRow({ title: theme.PRESETS[name].label, options: theme.PRESETS[name].options, value: s.presets[name], onchange: (value) => theme.setPreset(name, value) });
  page.replaceChildren(
    ui.pageTitle("Appearance"),
    el("section", { class: "lx-group lx-theme-group" }, el("div", { class: "lx-theme-head" }, el("h2", { part: "group-label" }, "Theme"), tinta), picker.node),
    status,
    // Text size, drawings and animations right under the built-in themes, in reach; then the ready-made themes; Layout at the foot. (Make
    // it yours, the free look editor, is parked: parked/look-editor, Rafael 7 Dec 2026.)
    ui.group(null, [choice("text"), choice("art"), choice("motion")]),
    picker.more,
    ui.group(null, [ui.listRow({ title: "Layout", href: "#settings/appearance/layout" })]),
  );
  return { title: "Appearance", dispose: () => picker.dispose() };
}

// Every flag's theme (Appearance's All flags row): the whole grid at once, back to Appearance.
function flagsPage(page) {
  const status = statusLine();
  const picker = flagPicker({ say: status.say });
  page.replaceChildren(ui.pageTitle(t("settings.appearance.flagsTitle"), t("settings.appearance.flagsSub")), status, picker.node);
  return { title: t("settings.appearance.flagsTitle"), back: toAppearance, dispose: () => picker.dispose() };
}

// Density and cards: what few people change. (The reader's and the AI's choices are parked: parked/reader, parked/ai.)
function layoutPage(page) {
  const s = theme.getSettings();
  const choice = (name, sub) => ui.choiceRow({ title: theme.PRESETS[name].label, sub, options: theme.PRESETS[name].options, value: s.presets[name], onchange: (value) => theme.setPreset(name, value) });
  page.replaceChildren(
    ui.pageTitle("Layout"),
    ui.group(null, [
      choice("density"),
      choice("card"),
    ]),
  );
  return { title: "Layout", back: toAppearance };
}

const toAppearance = { href: "#settings/appearance", label: "Appearance" };
// ---------- Sync across devices ----------

function syncPage(page) {
  const msg = message();
  const state = el("ul", { part: "list" });
  const kept = el("ul", { part: "list" });
  const renderSync = (status = sync.syncStatus()) => {
    state.replaceChildren(
      ui.listRow({
        title: status.syncing ? "Syncing…" : !status.targets.length ? "Not syncing" : status.at ? `Last synced ${when(status.at)}` : "Not synced yet",
        sub: !status.targets.length ? undefined : status.error ? `It didn't finish: ${status.error}` : "Through your account",
        trailing: status.targets.length
          ? ui.button("Sync now", {
              size: "sm",
              onclick: async () => {
                const after = await sync.syncNow();
                if (after.error) msg.say(after.error, "wrong");
                else msg.say("Synced with your account", "right");
              },
            })
          : el("span"),
      }),
    );
    // What's yours first, in the order each kind registers; the settings that go with you (how you like to study, sound effects) last.
    const settingsLast = (kind) => (kind.id === "study-settings" || kind.id === "sound" ? 1 : 0);
    kept.replaceChildren(
      ...[...status.kinds].sort((a, b) => settingsLast(a) - settingsLast(b)).map((kind) =>
        ui.listRow({
          title: kind.label,
          sub: kind.error ?? (kind.count == null ? "" : `${kind.counted ? kind.counted(kind.count) : kind.count.toLocaleString()} on this device`),
        }),
      ),
    );
  };
  renderSync();
  const stop = sync.onSyncStatus(renderSync);
  sync.syncNow();
  // What's kept there and how it syncs, a press away.
  const whatsKept = () => {
    const sheet = ui.sheetLayer({ label: "What's kept there" });
    sheet.lxBody.append(
      el(
        "div",
        { class: "lx-stack lx-sheet-words" },
        el("h2", { class: "lx-sheet-title" }, "What's kept there"),
        kept,
        el("p", {}, "Your devices sync through your account's copy: a few seconds after a change, when you come back to the app, and every 15 minutes. When two devices change the same thing, the later change wins."),
      ),
    );
    sheet.lxOpen();
  };
  page.replaceChildren(
    ui.pageTitle(
      "Sync across devices",
      sync.syncTargets().some((t) => t.id === sync.ACCOUNT_STORE) ? "Your progress and your packs are kept with your account, the same on every device you sign in on." : "Your progress stays on this device.",
    ),
    msg,
    el("section", { class: "lx-group" }, state, el("ul", { part: "list" }, ui.listRow({ title: "What's kept there", opens: "sheet", onclick: whatsKept }))),
  );
  return { title: "Sync across devices", dispose: stop };
}

// ---------- Your data ----------

const answers = (n) => `${n.toLocaleString()} ${n === 1 ? "answer" : "answers"}`;
const day = (ms) => new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });

/**
 * Clearing study progress: on this device (two presses), or with your account keeping its copy, everywhere (a sheet that says
 * so), and while a clear can still be undone, a row to bring it back.
 */
function clearProgressRows(page, msg) {
  const targets = sync.syncTargets();
  // Where a clear reaches, in words: with your account keeping its own copy, every device you're signed in on and that copy.
  const reach = "on every other device you're signed in on at its next sync, and in your account's own copy";
  const again = () => data(page);
  const undo = async (id) => {
    try {
      const n = await undoClear(id);
      sync.syncNow();
      again();
      return n;
    } catch (error) {
      throw new Error(`Undo needs your account: ${error.message}`);
    }
  };
  const rows = [];
  if (!targets.length) {
    rows.push(
      twoStepRow({
        title: "Clear study progress on this device",
        sub: `${answers(allEvidence().length)} so far`,
        confirm: "Press again to clear it",
        action: async () => {
          await clearProgress();
          await forgetDerived();
          msg.say("Study progress on this device cleared", "right");
        },
      }),
    );
  } else {
    const confirm = () => {
      const count = allEvidence().length;
      const sheet = ui.sheetLayer({ label: "Clear study progress everywhere", onClose: () => sheet.remove() });
      sheet.lxBody.append(
        el("h2", { class: "lx-sheet-title" }, "Clear study progress everywhere?"),
        el(
          "p",
          {},
          `This clears your study progress up to now: on this device at once (${answers(count)}), and ${reach}. Answers made after it stay. For ${UNDO_CLEAR_DAYS} days you can bring it back with Undo, here or on any of those devices.`,
        ),
        el(
          "div",
          { class: "lx-inline-form" },
          ui.button("Clear everywhere", {
            variant: "danger",
            onclick: async () => {
              try {
                await clearProgress({ everywhere: true });
              } catch (error) {
                sheet.lxClose();
                msg.say(`Nothing was cleared: clearing everywhere goes through your account, and it couldn't be reached (${error.message}).`, "wrong");
                return;
              }
              // What was worked out from it and kept (the word index, the plan's parts) goes with it, as a clear on this device alone takes it.
              await forgetDerived();
              const [batch] = clearedProgress();
              sheet.lxClose();
              sync.syncNow();
              again();
              lookToast("right", "Study progress cleared everywhere", { undo: batch ? () => undo(batch.id) : undefined });
            },
          }),
          ui.button("Cancel", { variant: "fade", onclick: () => sheet.lxClose() }),
        ),
      );
      page.append(sheet);
      sheet.lxOpen();
    };
    rows.push(ui.listRow({ title: "Clear study progress everywhere", sub: `${answers(allEvidence().length)} so far, on every device and in your account's copy`, trailing: el("span"), onclick: confirm }));
  }
  for (const batch of clearedProgress()) {
    rows.push(
      ui.listRow({
        title: "Bring back cleared study progress",
        sub: `${answers(batch.rows)} cleared ${when(batch.at)}; Undo works until ${day(batch.until)}`,
        trailing: ui.button("Undo", {
          size: "sm",
          onclick: async () => {
            try {
              const n = await undo(batch.id);
              lookToast("right", `${answers(n)} brought back`);
            } catch (error) {
              msg.say(error.message, "wrong");
            }
          },
        }),
      }),
    );
  }
  return rows;
}

function data(page) {
  const msg = message();
  const exportAll = async () => {
    try {
      const server = await api("/api/me/export");
      const look = JSON.parse(await (await theme.exportTheme()).text());
      const file = {
        ...server,
        device: {
          appearance: theme.getSettings(),
          theme: look,
          studySettings: getStudySettings(),
          studyEvidence: allEvidence(),
          // The packs your AI made, and which packs (yours or built-in) you've turned off.
          packs: yourPacks().map(({ pack, addedAt, changedAt, by }) => ({ ...pack, addedAt: new Date(addedAt).toISOString(), changedAt: new Date(changedAt).toISOString(), by })),
          packsOff: packsOff(),
          // The words you've said you know, as you read (per language).
          wordBank: bankExport(),
          // The things you finished each day and your pauses: what your streak counts.
          streak: streakExport(),
        },
      };
      const name = `lexicommons-export-${new Date().toISOString().slice(0, 10)}.json`;
      const text = JSON.stringify(file, null, 2);
      download(name, text);
      msg.say(`Downloaded ${name} (${bytes(text.length)})`, "right");
    } catch (error) {
      msg.say(error.message, "wrong");
    }
  };
  page.replaceChildren(
    ui.pageTitle("Your data"),
    msg,
    ui.group(null, [
      ui.listRow({ title: "Download everything", trailing: el("span"), onclick: exportAll }),
      wordsRow(
        "What's in the download",
        "Your account, your ways to sign in, sessions, and from this device your appearance, study settings, study progress and your packs.",
      ),
    ]),
    // The deletes, each saying what it takes: no heading over them (the 6 Nov audit).
    el(
      "section",
      { class: "lx-group", "aria-label": "Start over" },
      el(
        "ul",
        { part: "list" },
        ...clearProgressRows(page, msg),
      ),
      ...(sync.syncTargets().length
        ? [el("p", { part: "group-note" }, `${sync.syncTargets().some((t) => t.id === sync.ACCOUNT_STORE) ? "Your study progress and your packs are kept with your account." : "Your study progress and your packs stay on this device."}`)]
        : []),
    ),

  );
  return { title: "Your data" };
}

/** What's kept on the device that was worked out from progress and packs (the word index, the plan's parts): it goes when they do. */
async function forgetDerived() {
  await Promise.all([import("../know/word-index.js").then((m) => m.forgetWordIndex()), import("../study/plan-kept.js").then((m) => m.forgetPlanKept())]).catch(() => {});
}

/**
 * Everything Lexicommons keeps on this device, gone: progress, practices, packs, texts, the word bank, settings, the look, and what was worked out from them. After an account is deleted, and when another account takes the device for its own
 * progress (shell/other-owner.js). Nothing here asks the server anything.
 */
export async function clearThisDevice() {
  await clearProgress();
  await clearPacks();
  clearBanks();
  resetStudySettings();
  await theme.resetLook().catch(() => {});
  await theme.clearHistory();
  // Last, so nothing above brings them back: what was worked out from the progress and the packs, and kept.
  await forgetDerived();
  for (const key of Object.keys(localStorage)) if (key.startsWith("lx.") || key.startsWith("lc_")) localStorage.removeItem(key);
}

/** Deleting your account: red from the start, asking once on the row (Account's page, the 6 Nov audit: it lives only there). */
function deleteAccountGroup(msg) {
  return ui.group(
    null,
    [
      twoStepRow({
        variant: "danger",
        title: "Delete my account",
        confirm: "Press again to delete it for good",
        action: async () => {
          try {
            await del("/api/me", { confirm: "delete my account" });
            await clearThisDevice();
            location.assign("/login?deleted=1");
          } catch (error) {
            msg.say(error.message, "wrong");
          }
        },
      }),
      wordsRow(
        "What deleting takes",
        `It removes your account from ${t("core.appName")} for good: your passkeys and other ways to sign in, tokens, connected apps, notes and files, and this device's progress, packs, texts, settings.`,
        "Download everything first if you want a copy.",
      ),
    ],
  );
}

// ---------- About ----------

function about(page, ctx) {
  // The version running, and under it, only while a newer one is ready on this device, a row saying so with Reload (shell/new-version.js:
  // nothing else anywhere says it). Add to Home Screen: this device's steps (or the browser's own install button) on a page of its own.
  const rows = () => [
    ui.listRow({ title: "Privacy", href: "/privacy" }),
    ui.listRow({ title: "Terms", href: "/terms" }),
    ui.listRow({ title: "Version", value: appVersion() }),
    ...(newVersionReady()
      ? [ui.listRow({ title: "A new version is ready", trailing: ui.button("Reload", { variant: "fade", size: "sm", onclick: reloadIntoNewVersion }) })]
      : []),
  ];
  const first = ui.group(null, rows());
  page.replaceChildren(ui.pageTitle("About", "Free and open source."), first, ui.group(null, [sourceRow(), basedOnRow(), picturesRow()]), ui.group(null, [installAboutRow()]));
  // Ready while the page is open: the row comes in its place.
  const dispose = onNewVersionReady(() => first.isConnected && first.replaceWith(ui.group(null, rows())));
  return { title: "About", dispose };
}

/** The code the app runs, on GitHub: the AGPL offers it to everyone who uses the app. Opened in the browser, beside the app, with GitHub's
 * own mark as the sign-in button draws it (lx/brands.js). */
const SOURCE_URL = "https://github.com/Altai-Blue-Horizon/language-app";
function sourceRow() {
  const holder = document.createElement("span");
  holder.innerHTML = SIGN_IN_WAYS.github.mark;
  const item = ui.listRow({ art: holder.firstElementChild, title: "Source code", sub: t("settings.about.source"), href: SOURCE_URL });
  const link = item.querySelector("a");
  if (link) Object.assign(link, { target: "_blank", rel: "noopener" });
  return item;
}

/** The credit the licences ask for (Rafael, 10 Dec 2026: the one place in the app that names Lexicommons): the app it's built from, and
 * its licences, opened in the browser beside the app. */
const BASED_ON_URL = "https://github.com/Imaginative-Prompting/lexicommons";
function basedOnRow() {
  const item = ui.listRow({ title: t("settings.about.basedOn"), sub: t("settings.about.basedOnSub"), href: BASED_ON_URL });
  const link = item.querySelector("a");
  if (link) Object.assign(link, { target: "_blank", rel: "noopener" });
  return item;
}

/** The credit ARASAAC asks for wherever its pictures are used (study/pictograms.js; NOTICE). */
const ARASAAC_URL = "https://arasaac.org";
function picturesRow() {
  const item = ui.listRow({ title: t("settings.about.pictures"), sub: t("settings.about.picturesSub"), href: ARASAAC_URL });
  const link = item.querySelector("a");
  if (link) Object.assign(link, { target: "_blank", rel: "noopener" });
  return item;
}

// ---------- Admin ----------

/** Admin: what only an admin uses, in one place (the 6 Nov audit): the first run, the sound test (the
 * design system and the edge test are parked: parked/demo-pages/). */
function adminPage(page) {
  const body = el("div", { class: "lx-stack" }, ui.loadingState());
  page.replaceChildren(ui.pageTitle("Admin"), body);
  whoAmI()
    .then((me) => {
      if (!page.isConnected) return;
      if (!me?.roles?.includes("admin")) return body.replaceChildren(el("p", { class: "lx-muted" }, "This is for an admin."));
      // One look for them: a symbol as the root's, and the end saying what a press does (the first run starting here, the pages with theirs).
      body.replaceChildren(
        el(
          "section",
          { class: "lx-group lx-admin" },
          el(
            "ul",
            { part: "list" },
            ui.listRow({ symbol: "path-q", title: "See the first run", trailing: el("span"), onclick: () => openWelcome() }),
            // Temporary: a link from elsewhere would open the browser, and it's the Home Screen app this measures (public/sound-test/).
            ui.listRow({ symbol: "speaker", title: "Sound test", href: "/sound-test/" }),
          ),
        ),
      );
    })
    .catch((error) => page.isConnected && body.replaceChildren(ui.loadFailed(error, () => adminPage(page))));
  return { title: "Admin" };
}

/**
 * Renders a Settings page into `page`. rest = the route after #settings; params.from = "study" when the quick
 * session's gear opened it (its back link then returns to Study). Returns { title, back, dispose }.
 */
export function renderSettings(page, rest, ctx, params = {}) {
  const [section, sub] = rest;
  page.setAttribute("data-settings", "");
  const toVoice = { href: "#settings/voice", label: "Sound and speech" };
  let view;
  if (section === "account" && sub === "email") view = emailPage(page);
  else if (section === "account") view = account(page, ctx, params);
  else if (section === "appearance" && sub === "layout") view = layoutPage(page);
  else if (section === "appearance" && sub === "flags") view = flagsPage(page);
  else if (section === "appearance") {
    // The old single page's address opens the menu that replaced it; so do the free look editor's pages (Make it yours, Colors, Images,
    // Custom CSS, Your themes: parked in parked/look-editor).
    if (sub) history.replaceState(history.state, "", "#settings/appearance");
    view = appearance(page);
  }
  else if (section === "voice") view = voiceMenu(page);
  else if (section === "study" && (sub === "voices" || sub === "listening")) {
    // The page's first address (26 Oct) opens it under its new name.
    if (sub === "listening") history.replaceState(history.state, "", "#settings/study/voices");
    view = voicesSettings(page, toVoice);
  } else if (section === "study" && (sub === "speaking" || sub === "say")) {
    // Say it's own page (before 6 Nov) is part of Speaking now.
    if (sub === "say") history.replaceState(history.state, "", "#settings/study/speaking");
    view = speakingSettings(page, toVoice);
  }
  else if (section === "language") view = languageSettings(page);
  else if (section === "sync") view = syncPage(page);
  else if (section === "data") view = data(page);
  else if (section === "install") view = installSettings(page, sub, ctx, params);
  else if (section === "about") view = about(page, ctx);
  else if (section === "report") view = reportPage(page, ctx);
  else if (section === "admin") view = adminPage(page);
  else if (section === "downloads") view = downloadsPage(page, params.from === "speaking" ? { href: "#settings/study/speaking", label: "Speaking" } : undefined);
  else view = menu(page, ctx);
  return {
    title: view.title,
    get back() {
      return view.back ?? { href: "#settings", label: t("study.vocab.profile") };
    },
    dispose: view.dispose,
    refresh: view.refresh,
    // What the page draws from the device, once it's in (the router holds the page unseen until then, 400 ms at most).
    ready: view.ready,
  };
}

// A static page in the visitor's language, when the app has it (the home page, index.html; the sign-in page, login/index.html): the page
// is written in English, each piece marked data-t="<key>" (data-t-alt for an image's description, data-t-content for a meta's,
// data-t-label for what a screen reader says, data-t-placeholder for a field's example), and a shipped locale's strings file puts its words
// in. English, or a language the app hasn't got, changes nothing. Returns the locale used, or "en".

const wanted = () => [...new Set((navigator.languages?.length ? navigator.languages : [navigator.language ?? "en"]).map((code) => String(code).split("-")[0].toLowerCase()))];

/** values(): the numbers a page's words carry (the home page's facts), fetched only when a locale is there. */
export async function localizePage(values = async () => ({})) {
  for (const code of wanted()) {
    if (code === "en") return "en";
    if (!/^[a-z]{2,3}$/.test(code)) continue;
    const response = await fetch(`/i18n/${code}.json`).catch(() => null);
    if (!response?.ok) continue;
    const file = await response.json().catch(() => null);
    if (!file) continue;
    const i18n = await import("./lx/i18n.js");
    const read = i18n.readStrings(file);
    if (!read.strings.size) continue;
    i18n.setLocale(code, { strings: read.strings });
    document.documentElement.lang = i18n.htmlLang();
    document.documentElement.dir = i18n.htmlDir();
    const vars = await values();
    for (const node of document.querySelectorAll("[data-t]")) node.textContent = i18n.t(node.dataset.t, vars);
    for (const node of document.querySelectorAll("[data-t-alt]")) node.alt = i18n.t(node.dataset.tAlt, vars);
    for (const node of document.querySelectorAll("[data-t-content]")) node.content = i18n.t(node.dataset.tContent, vars);
    for (const node of document.querySelectorAll("[data-t-label]")) node.setAttribute("aria-label", i18n.t(node.dataset.tLabel, vars));
    for (const node of document.querySelectorAll("[data-t-placeholder]")) node.placeholder = i18n.t(node.dataset.tPlaceholder, vars);
    return code;
  }
  return "en";
}

/** This device in a few words ("iPhone, installed app"), as the account shows it (the look's history, a pack change's). */
export function deviceLabel() {
  const ua = navigator.userAgent;
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Macintosh/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "A device";
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  return `${os}, ${installed ? "installed app" : "browser"}`;
}

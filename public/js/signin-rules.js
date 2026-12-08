// The sign-in page's rules (signin.js), apart from the page so scripts/test-signin.mjs plays them in Node.

const HOME = "/app/";

/** Where to go once signed in: ?next= when it's a page of this site (a path, never another site's address, nor the sign-in page
 *  itself), else the app. */
export function nextPage(search) {
  const raw = new URLSearchParams(search).get("next");
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || /[\u0000-\u001f]/.test(raw)) return HOME;
  if (raw === "/login" || raw.startsWith("/login/") || raw.startsWith("/login?")) return HOME;
  return raw;
}

/** The notice the page opens with: after signing out or deleting the account (Settings sends ?signedout=1, ?deleted=1). */
export function openingNotice(search) {
  const query = new URLSearchParams(search);
  if (query.get("deleted") === "1") return "signin.deleted";
  if (query.get("signedout") === "1") return "signin.signedOut";
  return null;
}

/** What the fields say before anything is sent: the message's key, or null to send them. */
export const fieldsProblem = (login, password) => (!login.trim() || !password ? "signin.missing" : null);

/** The message for a refused sign-in, by the server's answer (plugin/abh-learn/includes/accounts.php); never its words, so every
 *  message goes through the translation system. status null: the request never reached the server. */
export function refusalKey(status) {
  if (status === null) return "signin.offline";
  if (status === 400) return "signin.missing";
  if (status === 401) return "signin.wrongLogin";
  if (status === 429) return "signin.tooMany";
  return "signin.wrong";
}

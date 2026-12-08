// The sign-in page (login/index.html): a nickname or email and a password, sent to the server (POST /api/auth/password/login,
// plugin/abh-learn/includes/accounts.php), which sets WordPress's login cookie; then on to ?next= (signin-rules.js), the app by default.
// Every word comes from the catalog (i18n/en/signin.js), in the visitor's language when the app has it (page-words.js).
import { t } from "./lx/i18n.js";
import { localizePage } from "./page-words.js";
import { fieldsProblem, nextPage, openingNotice, refusalKey } from "./signin-rules.js";

const form = document.getElementById("signin-form");
const loginField = document.getElementById("signin-login");
const passwordField = document.getElementById("signin-password");
const showButton = document.getElementById("signin-show");
const submit = document.getElementById("signin-submit");
const errorBox = document.getElementById("signin-error");
const notice = document.getElementById("signin-notice");
const next = nextPage(location.search);

const ready = localizePage().catch(() => "en");

// After signing out or deleting the account: a calm notice at the top.
const opening = openingNotice(location.search);
if (opening) {
  ready.then(() => {
    notice.querySelector('[data-part="feedback-title"]').textContent = t(opening);
    notice.hidden = false;
  });
}

function showError(key) {
  errorBox.querySelector('[data-part="feedback-title"]').textContent = t(key);
  errorBox.hidden = false;
}

// Show: the password as typed, so a mistake can be seen; Hide puts the dots back. The field keeps its place and its focus.
showButton.addEventListener("click", () => {
  const shown = passwordField.type === "text";
  passwordField.type = shown ? "password" : "text";
  showButton.textContent = t(shown ? "signin.show" : "signin.hide");
  showButton.setAttribute("aria-pressed", String(!shown));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  const login = loginField.value;
  const password = passwordField.value;
  const problem = fieldsProblem(login, password);
  if (problem) return showError(problem);
  submit.disabled = true;
  let status = null;
  try {
    const response = await fetch("/api/auth/password/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: login.trim(), password }),
      credentials: "same-origin",
    });
    status = response.status;
    if (response.ok) {
      location.assign(next);
      return;
    }
  } catch {
    status = null;
  }
  submit.disabled = false;
  showError(refusalKey(status));
});

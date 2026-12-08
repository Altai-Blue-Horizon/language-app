// The sign-in page's words (public/login/index.html, each piece marked data-t="<key>"; public/js/signin.js shows the messages and puts a
// locale's words in through page-words.js). The page is written in English as it stands, and scripts/test-site-pages.mjs holds it to
// these entries word for word. Each entry is [English, about]: what it is, where it shows and how much room it has.

export default {
  "signin.pageTitle": ["Sign in · Language app", "The sign-in page's title, in the browser's tab (login/index.html <title>). Keep the app's name as the app name entry has it."],
  "signin.appName": ["Language app", "The app's name beside its drawing at the top of the sign-in page. A placeholder until the app has its own name; one or two words."],
  "signin.title": ["Sign in", "The sign-in page's heading, very large. One or two words."],
  "signin.login": ["Nickname or email", "The sign-in page: the label over the first field, where a learner types the nickname or email of their account. A few words."],
  "signin.loginExample": ["e.g. aigerim or you@mail.com", "The sign-in page: the grey example inside the nickname or email field before anything is typed. Keep aigerim (a nickname) and you@mail.com (an email) as they are, or use a nickname usual in your language."],
  "signin.password": ["Password", "The sign-in page: the label over the password field. One word."],
  "signin.show": ["Show", "The sign-in page: the small button inside the password field that shows the password as it was typed. One short word."],
  "signin.hide": ["Hide", "The sign-in page: the same small button once the password is shown; it hides it again. One short word."],
  "signin.submit": ["Sign in", "The sign-in page's large button under the fields, which signs in. One or two words."],
  "signin.forgot": ["Forgot your password? Ask your group leader.", "The sign-in page: a quiet line under the Sign in button for someone who doesn't remember their password. The group leader is the teacher or leader who gave the learner their account. Two short sentences."],
  "signin.signedOut": ["You've signed out.", "The sign-in page: a notice with a check mark at the top, after signing out in Settings. One short sentence."],
  "signin.deleted": ["Your account has been deleted.", "The sign-in page: a notice with a check mark at the top, after deleting the account in Settings. One short sentence."],
  "signin.missing": ["Write your nickname or email, and your password.", "The sign-in page: the message under the button when Sign in is pressed with a field left empty. One sentence."],
  "signin.wrongLogin": ["That nickname or email and password don’t match an account.", "The sign-in page: the message under the button when the nickname or email and the password don't fit together. It never says which of the two was wrong. One sentence."],
  "signin.tooMany": ["Too many tries. Try again in 15 minutes.", "The sign-in page: the message after ten wrong tries in a short time; signing in works again after 15 minutes. Two short sentences."],
  "signin.offline": ["No connection. Connect to the internet and try again.", "The sign-in page: the message when the phone has no internet connection, so signing in can't reach the server. Two short sentences."],
  "signin.wrong": ["Something went wrong. Try again.", "The sign-in page: the message when the server fails for another reason. Two short sentences."],
  "signin.privacy": ["Privacy", "The sign-in page's foot: the link to the privacy page. One word."],
  "signin.terms": ["Terms", "The sign-in page's foot: the link to the terms of use. One word."],
};

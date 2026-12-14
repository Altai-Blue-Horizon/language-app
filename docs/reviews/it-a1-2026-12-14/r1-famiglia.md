# Review r1 – famiglia

## Must fix

- **famiglia-40, wrong "La nostra madre è di Genova.":** this is not safely wrong. With nostro and vostro, the article before a singular family noun is optional in grammars and common in use (la nostra mamma, il nostro zio). Fix: wrong "Nostre madre è di Genova."
- **famiglia-42, wrong "Dove abita il vostro zio?":** same problem. "Il vostro zio" is acceptable and common. Fix: wrong "Dove abita vostri zio?"
- **famiglia-67, wrong "Nonna Rosa conosci tutti a Genova!" and gap option "conosci":** read as said to her, "Nonna Rosa, conosci tutti a Genova!" (= Nonna Rosa, you know everyone in Genoa!) is natural, correct Italian. Only a comma separates it from the wrong version, and spoken they sound the same. "Conosco" has the same problem ("Nonna Rosa, conosco tutti…"). Fix: rewrite the sentence so no name comes right before the verb. Text "La nonna di Luca conosce tutti a Genova!", means "Luca's grandmother knows everyone in Genoa!", words `[["La","il"],["nonna","nonno"],["di","di"],["Luca"],["conosce","conoscere"],["tutti","tutto"],["a","a"],["Genova"]]`, punct "!", literal `[["The"],["grandmother"],["of"],["Luca"],["knows"],["everyone"],["in"],["Genoa"]]`, english `[0,1,2,3,4,5,6,7]`, wrong `["La nonna di Luca conosci tutti a Genova!", "La nonna di Luca sa tutti a Genova!"]`, gap `{ "index": 4, "options": ["conosce", "conosci", "conosco"] }`.

## Should fix

- **Lesson la-mia-famiglia, word mio (and famiglia-5):** "I miei genitori" uses miei, but the lesson only teaches mio and mia. Later gaps also offer miei and mie as distractors. Fix the means: "my, with the article: il mio lavoro, la mia casa, i miei genitori (plural miei, mie); but none with one family member: mio padre, mia sorella".
- **famiglia-7, wrong "Luca hai una sorella." and famiglia-46, wrong "Luca hai un gatto.":** with a comma, or when heard, both are correct ("Luca, hai una sorella." = Luca, you have a sister). Fix: famiglia-7 wrong "Luca ha una sorello."; famiglia-46 wrong "Luca ha uno gatto."
- **famiglia-68, gap option "sono":** "Paolo, sono figlio unico" (= Paolo, I'm an only child) is correct with a comma. Fix: options `["è", "ha", "fa"]`.
- **famiglia-62:** the comma in "Chi è lì, con Nonna Rosa?" is unnatural. Fix: text "Chi è lì con Nonna Rosa?", word `["lì", "lì"]` (no comma), means "Who's that there with Nonna Rosa?", wrong `["Chi è li con Nonna Rosa?", "Chi è lì con Nonno Rosa?"]`, gap options `["lì", "li"]`.
- **famiglia-storia, line 6 (Nonna Rosa):** means "Hello, dear!" hides the bambina joke that the last line pays off ("Sei una bambina!"). It also clashes with bambina = little girl, which the lesson just taught. Fix: means "Hello, little one! What's your name?"

## Verdict

not ready

## Writer's response

- Declined: famiglia-40, wrong "La nostra madre è di Genova.": I kept it. The standard rule drops the article before a singular, unmodified family noun with nostro too, and the coordinator ruled that this kind of distractor counts as wrong.
- Declined: famiglia-42, wrong "Dove abita il vostro zio?": I kept it for the same reason (the coordinator confirmed that "il vostro zio" is wrong).
- Changed: famiglia-67 rewritten as given ("La nonna di Luca conosce tutti a Genova!"), with the wrongs and gap as given.
- Changed: lesson la-mia-famiglia, means of mio now covers i miei genitori (plural miei, mie).
- Changed: famiglia-7, wrong → "Luca ha una sorello."; famiglia-46, wrong → "Luca ha uno gatto.".
- Changed: famiglia-68, gap options → è / ha / fa.
- Changed: famiglia-62, comma removed ("Chi è lì con Nonna Rosa?"), with the means, wrongs and gap options to match.
- Changed: storia line 6, means → "Hello, little one! What's your name?".

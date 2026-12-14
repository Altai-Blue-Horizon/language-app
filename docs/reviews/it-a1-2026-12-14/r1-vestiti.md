# Review r1 – vestiti

## Must fix

- **vestiti-77, wrong "Compra tu i calzini per papà?" and gap option "Compra":** compra is also the tu imperative, which this unit teaches ("Emma, prova anche la gonna!", vestiti-53). "Compra tu i calzini per papà!" (= You buy the socks for Dad!) is correct, so the gap has two defensible answers. "Comprare" won't work as a replacement either: "Comprare tu i calzini per papà?" is a correct incredulous infinitive question. Fix: wrong `["Compro tu i calzini per papà?", "Compri tu il calzini per papà?"]`, gap options `["Compri", "Compro", "Comprano"]`.

## Should fix

- **vestiti-68, wrong "Emma compri una borsa per Nonna Rosa." and gap option "compri":** with a comma, or when heard, "Emma, compri una borsa per Nonna Rosa." (= Emma, you're buying a bag for Nonna Rosa) is correct. "Compro" has the same problem. Fix: wrong "Emma comprare una borsa per Nonna Rosa.", gap options `["compra", "comprare"]`.
- **Lesson questa-o-quella, word quello:** the means says "before a masculine noun quel", but this unit's own sconto and zaino take quello. A learner who follows the note writes "quel sconto". Fix: means "that, that one: quello, quella; before a masculine noun quel (quel cappello), but quello before s + consonant or z (quello sconto, quello zaino)".
- **Lesson rosso-o-blu, word marrone:** "for hair and eyes: castano" is misleading. Occhi marroni is the everyday form. Fix: means "brown, for things and eyes (for hair: castano; eyes: castani or marroni)".
- **vestiti-storia, line 4 (Emma):** she asks for "Blu o nera", then in line 8 says she doesn't much like black. Fix: text "Blu, per favore.", means "Blue, please.", words `[["Blu","blu"], ["per"], ["favore."]]`, chunks `["per-favore"]`. Line 5 can stay: Chiara offers a black one as well.
- **Task vestiti-negozio:** the model says "Sto solo guardando" and in the same breath asks for another size. Fix: prompt "You're in Chiara's shop in Firenze. Say you're just looking. Then you see a jacket you like: ask if she has it in another size, say you'll try it on, and ask how much it costs."; model "Buongiorno! Sto solo guardando, grazie. Che bella giacca! Ha questa giacca in un'altra taglia? Provo la quaranta. Quanto costa?" (add `["Che"], ["bella"], ["giacca!","giacca"]` to words, and chunk `"che-bello"`).

## Verdict

not ready

## Writer's response

- Changed: vestiti-77, wrongs → "Compro tu i calzini per papà?" / "Compri tu il calzini per papà?"; gap options → Compri / Compro / Comprano.
- Changed: vestiti-68, wrong → "Emma comprare una borsa per Nonna Rosa."; gap options → compra / comprare.
- Changed: lesson questa-o-quella, means of quello now adds quello before s + consonant or z (quello sconto, quello zaino).
- Changed: lesson rosso-o-blu, means of marrone → "brown, for things and eyes (for hair: castano; eyes: castani or marroni)".
- Changed: storia line 4 → "Blu, per favore." (chunk per-favore).
- Changed: task vestiti-negozio, prompt and model as given (model adds "Che bella giacca!" with chunk che-bello).
- Declined: nothing.

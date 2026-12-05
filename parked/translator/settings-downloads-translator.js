// Cut from public/js/shell/settings-downloads.js when Translate was parked (4 Dec 2026). draw() listed each language's full translator
// first, before Whisper's models; the page also redrew on a change: `const stop = onTranslatorChange(() => draw());` (stop() in dispose).
import { onTranslatorChange, removeTranslator, translatorsHere } from "../translate/translator.js";

    for (const { lang, bytes: size } of translatorsHere()) {
      bytes += size ?? 0;
      big = true;
      rows.push(ui.listRow({ title: t("settings.downloads.translator", { language: languageLabel(lang) }), sub: mb(size), trailing: removeButton(async () => ((await removeTranslator(lang)), draw()), status) }));
    }

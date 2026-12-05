// The Translate demos taken out of public/js/design-know.js (parked 4 Dec 2026).

    states("Translate's field: either way (whichever finds more), or one way; the button changes it", [
      ["either way", translateField({ left: { code: "en", name: "English" }, right: { code: "nl", name: "Dutch" } })],
      ["English to Dutch", translateField({ left: { code: "en", name: "English" }, right: { code: "nl", name: "Dutch" }, both: false, value: "to read" })],
    ]),
    states("What Translate found", [
      ["a word", translateResult({ text: "lezen", meaning: "to read", from: "From Starter: Dutch word order", lang: "nl", speak: () => voice.speakWord("lezen", { lang: "nl" }) })],
      ["a whole sentence", translateResult({ variant: "sentence", text: "Ik heb gisteren een boek gelezen.", meaning: "I read a book yesterday.", from: "From Starter: Dutch word order", lang: "nl", speak: () => voice.speakWord("Ik heb gisteren een boek gelezen.", { lang: "nl" }) })],
    ]),
    states("What Translate says first, large: a sentence, a word, or the word-by-word line, labeled", [
      ["a sentence, Dutch typed", translateBest({ variant: "sentence", said: "Ik heb gisteren een boek gelezen.", meaning: "I read a book yesterday.", toEnglish: true, lang: "nl", from: "From Starter: Dutch word order", speak: () => voice.speakWord("I read a book yesterday.", { lang: "en" }), speakSaid: () => voice.speakWord("Ik heb gisteren een boek gelezen.", { lang: "nl" }) })],
      ["a word, English typed", translateBest({ variant: "word", said: "sneeuwbal", meaning: "snowball", toEnglish: false, lang: "nl", from: "From Dutch words 12,001–14,000", speak: () => voice.speakWord("sneeuwbal", { lang: "nl" }) })],
      ["the rough line", translateBest({ variant: "line", meaning: ["I want gladly a ", el("mark", { class: "lx-tr-miss" }, "xyzzyq")], toEnglish: true, lang: "nl", rough: true, notFound: ["xyzzyq"], speak: () => voice.speakWord("I want gladly a", { lang: "en" }) })],
    ]),
    states("Its next best guesses, one tap away", [
      ["closed", translateGuesses({ count: 3, rows: () => [translateResult({ text: "hallo", meaning: "hello, hi", lang: "nl" })] })],
      ["open", translateGuesses({ count: 2, open: true, rows: () => [translateResult({ text: "hallo", meaning: "hello, hi", lang: "nl", from: "From Dutch words 1–2,000" }), translateResult({ text: "aflopen", meaning: "to end, to turn out", lang: "nl", about: "For “loopt”" })] })],
    ]),
    states("The one wide button, with why the answer is what it is over it", [
      ["what your packs have", translateWide({ symbol: "cards-q", word: "In your packs", count: 6 })],
      ["nothing in your packs", translateWide({ icon: "compass", word: "Find a pack" })],
      ["a line that says why", translateStatus({ words: "There's no full translator for West Frisian." })],
      ["something on its way", translateStatus({ words: "Full translator coming: 14 of 37 MB", share: 14 / 37 })],
    ]),
    states("A pack that has it, to add", [
      ["one sentence", translatePack({ name: "Strong language", by: "Lexicommons · 1 sentence with this", add: ui.button("Add", { pressed: "false" }), line: ["Noem niemand een ", el("mark", {}, "imbeciel"), "."], means: "Don't call anyone an imbecile.", lang: "nl" })],
    ]),
    states("Choosing a language", [
      ["its wheel", (() => {
        const place = el("div");
        languagePicker({ items: [{ code: "en", name: "English", offline: true }, { code: "nl", name: "Dutch", offline: true }, { code: "de", name: "German", offline: true }, { code: "fr", name: "French", offline: true }], current: "nl", inline: place });
        return place;
      })()],
    ]),
    states("A main word: what it means, and the sentences of your packs that use it", [
      ["with more to show", translateWord({ word: "biertje", lang: "nl", meaning: "beer (a glass or bottle)", rows: [ui.sentenceRow({ text: "Zullen we een biertje drinken?", natural: "Shall we have a beer?", lang: "nl" })], restCount: 2, rest: () => [ui.sentenceRow({ text: "Ik drink vanavond een biertje.", natural: "I'm having a beer tonight.", lang: "nl" })] })],
    ]),

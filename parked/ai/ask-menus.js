// The ask-your-AI menus taken out of the app (parked 4 Dec 2026); both used askMenu from ai/ask.js (concept.js also imported `sentence` from
// ../study/content.js for its menu).

// from public/js/know/concept.js
// The "…" by a concept's name: ask your AI about it, with the sentence the page shows it in.
const EXPLAIN = {
  pattern: (name) => `Explain the pattern “${name}”: how it works, with a few examples.`,
  word: (name) => `Explain the word “${name}”: what it means and how it's used, with a few examples.`,
  phrase: (name) => `Explain the phrase “${name}”: what it means and when to use it, with a few examples.`,
};
function askAboutConcept(unit, info) {
  const item = itemsWith(unit)[0];
  const lang = learning();
  return askMenu({
    about: {
      language: lang,
      where: "concept",
      unit,
      ...(item ? { sentence: { id: item.id, text: sentence(item), literal: item.literal.map(([text]) => text).join(" "), natural: item.means } } : {}),
    },
    thing: `this ${info.kind}`,
    subject: `this ${info.kind}, with examples`,
    explain: (EXPLAIN[info.kind] ?? EXPLAIN.word)(writtenName(unit)),
    card: { text: writtenName(unit), lang: nameLang(unit, lang), meta: [info.kind[0].toUpperCase() + info.kind.slice(1), info.en].filter(Boolean).join(" · ") },
    label: `More about ${writtenName(unit)}`,
  });
}


// from public/js/study/session.js
  // The "…" on a result: ask your AI about the sentence, with the game and what you answered.
  function askAboutAnswer(item, { right, answer, skipped }) {
    const game = GAMES[plan.steps[index].kind]?.name;
    const shown = sentence(item);
    const unit = sentenceUnits(item)[0];
    return askMenu({
      about: {
        language: contentLanguage(),
        where: "study",
        sentence: { id: item.id, text: shown, literal: item.literal.map(([text]) => text).join(" "), natural: item.means },
        ...(game ? { game } : {}),
        right,
        ...(answer ? { answer } : {}),
        ...(unit ? { unit } : {}),
      },
      thing: "this sentence",
      subject: "this sentence and why it goes this way",
      explain: right || skipped ? "Explain this sentence: why its words go in this order, and the grammar in it." : "Explain this sentence, and why my answer was wrong: why its words go in this order, and the grammar in it.",
      card: { text: shown, lang: contentLanguage(), meta: [game, skipped ? "you didn't know it" : right ? "your answer was right" : "your answer was wrong"].filter(Boolean).join(" · ") },
      label: "More about this sentence",
    });

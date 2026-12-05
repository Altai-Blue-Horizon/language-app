// Cut from public/js/design-know.js (4 Dec 2026), after the install card's demo: your AI's card (parked/ai) and the book card's
// (parked/reader). It imported aiCard and bookCard from ./know/home-cards.js.

      demo(
        "Home's cards: your AI's last exchange drawn on a sun tile, Tinta beside your answer",
        el("div", { class: "lx-home-cards" }, aiCard({ exchange: { ai: { text: "Wat ga je dit weekend doen?", means: "What are you doing this weekend?" }, you: "Ik ga met mijn zus fietsen." }, client: "Claude", lang: "nl", language: "Dutch" })),
      ),
      demo(
        "Home's cards: the book you're reading, open (on Home it opens as you scroll to it)",
        el(
          "div",
          { class: "lx-home-cards" },
          (() => {
            const card = bookCard({
              reading: { id: "design-book", title: "De rode regenjas", textLang: "nl", lang: "nl", chapter: { n: 1, of: 1, title: "De rode regenjas" }, read: 0.4, passage: [{ text: "Op dinsdag was de lucht blauw. \"Mama, wanneer komt mijn wens uit?\", vroeg Manu.", target: false }] },
              where: "Page 4 of 10",
              language: "Dutch",
            });
            card.querySelector(".lx-hb-book")?.style.setProperty("--open", "1");
            return card;
          })(),
        ),
      ),

// Cut from public/js/know/today.js (Home) when the reader, Translate and the AI were parked (4 Dec 2026): the book you're reading and
// where you are in it, an open practice with your AI, your AI's last exchange, the shelf, and Translate's box on Home.
// wiring.patch has today.js as it was.

/** Where you are in what you're reading: a picture book's page, else its chapter, else (one chapter) how much you've read, as Read says it. */
const whereIn = (reading) =>
  reading.page
    ? t("home.pageOf", { page: reading.page.n, pages: reading.page.of })
    : reading.chapter.of > 1
      ? t("home.chapterOf", { chapter: reading.chapter.n, chapters: reading.chapter.of })
      : t("home.percentRead", { share: reading.read ?? 0 });
export const practiceHref = () => "#practice";

  // What the cards show beside what you're reading: its cover (Read's), the shelf's first books when you aren't, your last exchange with your AI.
  let cover = { cover: {}, picture: null, urls: [] };
  let shelf = null;
  let talk = null;
  // Each card drawn from what it shows (its key), and kept while that's the same: a redraw (the shelf arriving, coming back to Home) never puts a new
  // card under a finger, restarts its book or its Tinta, or moves the list.
  let shown = new Map(); // key → { node, stop }
  const drawBook = () => {
    const language = languageLabel(learning());
    // On a phone that hasn't added Lexicommons to its Home Screen once you've studied, the way to (settings-install.js).
    const offer = installOffer({ finishedSomething: streakNow().longest > 0 });
    const wanted = [];
    if (offer) wanted.push({ key: JSON.stringify(["install", offer.inApp]), make: () => ({ node: installCard({ inApp: offer.inApp, onDismiss: () => (offer.dismiss(), drawBook()) }) }) });
    // What has no tab: Read (for now, always: the book you're reading, else Read's own), and your AI once one's connected when it isn't in the bar.
    const where = reading ? whereIn(reading) : null;
    // With a book, its heading's end is the way to every book (as All of it is on Your progress); with none, the card itself opens Read.
    if (reading) wanted.push({ key: "reading-head", make: () => ({ node: el("div", { class: "lx-hc-head" }, ui.sectionHead(t("home.reading"), { link: { href: "#read", label: t("home.allBooks") } })) }) });
    // A language of your own has no books (they're in the languages Lexicommons lists): its card only while you're reading one.
    if (reading || !isOwnLanguage(learning()))
      wanted.push({
        key: JSON.stringify(["book", reading, cover.picture, where, shelf, language]),
        make: () => ({ node: bookCard({ reading, picture: reading ? cover.picture : null, where, shelf, language }) }),
      });
    if (aiConnected() && thirdTab() !== "ai") {
      const exchange = talk?.exchange ?? null;
      const client = talk?.client ?? null;
      // Under its own heading, never read as part of Reading.
      wanted.push({ key: "ai-head", make: () => ({ node: el("div", { class: "lx-hc-head" }, ui.sectionHead(t("home.yourAi"))) }) });
      wanted.push({ key: JSON.stringify(["ai", exchange, client, language]), make: () => ({ node: aiCard({ exchange, client, lang: learning(), language }) }) });
    }
    const next = new Map();
    for (const { key, make } of wanted) next.set(key, shown.get(key) ?? make());
    for (const [key, card] of shown) if (!next.has(key)) card.stop?.();
    const nodes = [...next.values()].map((card) => card.node);
    if (nodes.length !== keepList.children.length || nodes.some((node, i) => keepList.children[i] !== node)) keepList.replaceChildren(...nodes);
    // What a new card starts once it's in the page: the book opening with the scroll, Tinta reading your AI's line.
    for (const [key, card] of next) {
      if (shown.get(key) === card) continue;
      const stops = [card.node.matches('[data-variant="book"]') ? bookOpens(card.node) : null, card.node.matches('[data-variant="ai"]') ? aiCardReads(card.node) : null].filter(Boolean);
      card.stop = () => stops.forEach((stop) => stop());
    }
    shown = next;
    keepSection.hidden = !nodes.length;
  };
  const stopBook = () => {
    for (const card of shown.values()) card.stop?.();
  };

  // What only comes later: a practice that's open (from the server), what you're reading (from this device), and
  // practices your AI finished while you were away, saved here now (their evidence moves what you know).
  const later = () => {
    const version = evidenceVersion();
    collectFinished()
      .then((result) => {
        if (!alive) return;
        open = result.open.find((p) => p.mode === "app") ?? null;
        if (evidenceVersion() !== version) drawAll();
        else drawNext();
      })
      .catch(() => {});
    // Your last exchange with your AI (this device's practices, in the language you're learning), only with one connected.
    const talking = aiConnected()
      ? listPractices()
          .then((list) => {
            const practice = list.find((one) => languageOf(one) === learning() && lastExchange(one));
            talk = practice ? { exchange: lastExchange(practice), client: practice.client ?? null } : null;
          })
          .catch(() => {})
      : Promise.resolve((talk = null));
    return Promise.all([
      continueReading().then(async (found) => {
        if (!alive) return;
        reading = found;
        const key = found ? `${found.id} ${found.picture}` : null;
        if (!found || key === cover.key) return;
        const next = await coverOfBook(found.id, found.picture).catch(() => ({ cover: {}, picture: null, urls: [] }));
        for (const url of cover.urls) URL.revokeObjectURL(url);
        cover = { ...next, key };
      }),
      talking,
    ])
      .catch(() => {})
      .then(() => {
        if (!alive) return;
        drawNext();
        drawBook();
        if (!reading && !shelf)
          loadCatalog()
            .then((catalog) => {
              if (!alive) return;
              shelf = shelfStart(catalog);
              if (!reading) drawBook();
            })
            .catch(() => {});
      });
  };
  // Shown whole once what you're reading is known (shell/main.js reveal).
  const ready = later();

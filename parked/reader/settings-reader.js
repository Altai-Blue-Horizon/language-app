// Cut from public/js/shell/settings.js when the reader was parked (4 Dec 2026). Its imports were:
//   import { bringBackTexts, clearReading, deleteTextsEverywhere, readingExport, TEXTS_BACK_DAYS, textsToBringBack } from "../read/store.js";
//   import { clearRemovedTexts } from "../read/text-inbox.js";
// Layout had `choice("reader", "How long texts open")` after density and card. Your data's export held `texts: await readingExport()`
// and its words ended "your texts' titles, where you are in each, and your highlights and notes"; the note under the deletes said
// "Your study progress, your packs and your texts …". clearThisDevice ran clearReading() and clearRemovedTexts(). wiring.patch has it all.

// ---- Your data: `let deleteTexts = null;` first, then in the deletes after clearProgressRows: ----
        // Your texts go to your other devices (read/store.js, the texts kind): deleting them is everywhere, with a week to bring them back.
        (deleteTexts = twoStepRow({
          title: "Delete your texts everywhere",
          sub: `Everything in Read on every device you're signed in on, your place in each, your highlights and notes. For ${TEXTS_BACK_DAYS} days you can bring them back here.`,
          confirm: "Press again to delete them everywhere",
          action: async () => {
            const n = await deleteTextsEverywhere();
            await clearRemovedTexts();
            // A toast, as Bring back's: the page is drawn again at once, with the row that brings them back.
            lookToast("right", n ? `${n === 1 ? "Your text" : "Your texts"} deleted everywhere` : "There were no texts to delete");
            data(page);
          },
        })),
        // Only with some to delete (they come from an AI, connected now or once).
        practicesRow,

// ---- after the page is drawn: ----
  // Texts deleted everywhere from here, for their week: one row to bring them all back (on every device).
  textsToBringBack().then((kept) => {
    if (!kept.length || !deleteTexts?.isConnected) return;
    deleteTexts.after(
      ui.listRow({
        title: "Bring back deleted texts",
        sub: `${kept.length === 1 ? "1 text" : `${kept.length} texts`}; you can bring them back until ${day(Math.min(...kept.map((t) => t.until)))}`,
        trailing: ui.button("Bring back", {
          size: "sm",
          onclick: async () => {
            const n = await bringBackTexts();
            lookToast("right", `${n === 1 ? "1 text" : `${n} texts`} brought back`);
            data(page);
          },
        }),
      }),
    );
  });

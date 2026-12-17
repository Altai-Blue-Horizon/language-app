// Cut from public/js/study/progress.js (17 Dec 2026): how the sample learner's evidence was written.

/**
 * The sample learner's evidence, written before its first start (study/sample-start.js): every row into the sample's own database, which is
 * emptied first. It names no other database, so it can never write yours.
 */
export async function seedSampleEvidence(rows) {
  const database = await openDb(`lexicommons-study${SAMPLE_DB_SUFFIX}`);
  try {
    await new Promise((resolve, reject) => {
      const tx = database.transaction([STORE, KEPT, CLEARS], "readwrite");
      const store = tx.objectStore(STORE);
      store.clear();
      tx.objectStore(KEPT).clear();
      tx.objectStore(CLEARS).clear();
      for (const row of rows) store.add(stripped(row));
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    database.close();
  }
  return rows.length;
}


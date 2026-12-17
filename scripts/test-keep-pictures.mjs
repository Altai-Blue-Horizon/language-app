// The words' pictures kept for offline (study/pictures.js keepPicturesForOffline): in idle batches of at most four, what's kept already skipped,
// what a changed one replaced dropped, and stopped at once when the page changes. Exit 0 = pass.
//   node scripts/test-keep-pictures.mjs
let failed = 0;
const check = (name, problems) => {
  const list = [problems].flat().filter(Boolean);
  if (list.length) failed++;
  console.log(`${list.length ? "FAIL" : "ok  "}  ${name}${list.length ? `: ${list.slice(0, 8).join("; ")}` : ""}`);
};

async function pictureKeepProblems(idle) {
  await import("../public/js/study/path.js"); // as the app loads them
  const names = ["fetch", "caches", "location", "addEventListener", "removeEventListener", "requestIdleCallback", "cancelIdleCallback", "setTimeout", "clearTimeout"];
  const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  const problems = [];
  const events = new EventTarget();
  const scheduled = new Map();
  const pending = new Set();
  const asked = [];
  const turns = new Map();
  let turn = 0;
  let next = 0;
  let peak = 0;
  const ids = Array.from({ length: 14 }, (_, i) => String(100 + i));
  const HASH = "0123456789";
  const urls = ids.map((id) => `/pictograms/${id}.png?h=${HASH}`);
  // One kept from before the list changed, which nothing names now.
  const OLD = "/pictograms/100.png?h=9999999999";
  const picture = () => new Response("png", { headers: { "content-length": "3" } });
  const stored = new Map([[urls[0], picture()], [OLD, picture()]]);
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  const schedule = (fn) => { scheduled.set(++next, fn); return next; };
  const runIdle = () => {
    const entry = scheduled.entries().next().value;
    if (!entry) return;
    scheduled.delete(entry[0]);
    turn++;
    entry[1]({ timeRemaining: () => 50 });
  };
  const release = () => { for (const finish of [...pending]) finish(); };
  const drain = async (work) => {
    let done = false;
    work.finally(() => { done = true; });
    for (let i = 0; i < 100 && !done; i++) {
      release();
      await flush();
      runIdle();
      await flush();
    }
    if (!done) throw new Error("the picture keep didn't finish");
    return work;
  };
  try {
    globalThis.location = { href: "https://pictures.test/app/#today" };
    globalThis.addEventListener = events.addEventListener.bind(events);
    globalThis.removeEventListener = events.removeEventListener.bind(events);
    globalThis.requestIdleCallback = idle ? schedule : undefined;
    globalThis.cancelIdleCallback = (id) => scheduled.delete(id);
    globalThis.setTimeout = schedule;
    globalThis.clearTimeout = (id) => scheduled.delete(id);
    globalThis.caches = { open: async () => ({
      match: async (url) => stored.get(url),
      put: async (url, response) => stored.set(url, response),
      keys: async () => [...stored.keys()].map((url) => ({ url: new URL(url, location.href).href })),
      delete: async (request) => stored.delete(typeof request === "string" ? request : new URL(request.url).pathname + new URL(request.url).search),
    }) };
    globalThis.fetch = async (url, options = {}) => {
      if (url === "/pictograms/it.json") return Response.json({ format: "abh-pictograms", version: 1, language: "it", files: Object.fromEntries(ids.map((id) => [id, HASH])), units: { "w:casa": { id: 100 } } });
      asked.push(url);
      turns.set(turn, (turns.get(turn) ?? 0) + 1);
      return new Promise((resolve, reject) => {
        const finish = () => {
          pending.delete(finish);
          options.signal?.removeEventListener("abort", abort);
          resolve(new Response("png"));
        };
        const abort = () => {
          pending.delete(finish);
          reject(new Error("aborted"));
        };
        pending.add(finish);
        peak = Math.max(peak, pending.size);
        if (options.signal?.aborted) abort();
        else options.signal?.addEventListener("abort", abort, { once: true });
      });
    };
    const { keepPicturesForOffline } = await import(`../public/js/study/pictures.js?keep-test=${idle}`);
    const work = keepPicturesForOffline("it");
    await flush();
    if (asked.length) problems.push(`${asked.length} picture request before idle`);
    const result = await drain(work);
    if (peak > 4) problems.push(`${peak} picture requests in flight, limit 4`);
    if ([...turns.values()].some((n) => n > 4)) problems.push(`${Math.max(...turns.values())} pictures without another idle turn, limit 4`);
    if (asked.includes(urls[0]) || result.already !== 1) problems.push(`kept pictures weren't skipped: ${JSON.stringify(result)}`);
    if (result.kept !== 13) problems.push(`${result.kept} kept, not the 13 still to keep`);
    if (stored.has(OLD)) problems.push("a picture replaced by another is still kept");
    const count = asked.length;
    await drain(keepPicturesForOffline("it"));
    if (asked.length !== count) problems.push("a second keep fetched pictures already kept");
    for (const [event, duringFetch] of [["hashchange", false], ["hashchange", true], ["pagehide", true]]) {
      for (const url of urls.slice(1)) stored.delete(url);
      const keeping = keepPicturesForOffline("it");
      await flush();
      if (duringFetch) {
        runIdle();
        await flush();
      }
      const before = asked.length;
      if (event === "hashchange") location.href += "/next";
      events.dispatchEvent(new Event(event));
      await flush();
      if (pending.size) problems.push(`${event} left a picture request running`);
      const stopped = await drain(keeping);
      if (asked.length !== before || stopped.stoppedBy !== "stopped") problems.push(`${event} didn't stop the keep: ${asked.length - before} further requests, ${stopped.stoppedBy}`);
    }
  } catch (error) {
    problems.push(error.message);
  } finally {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
  return problems.map((problem) => `${idle ? "idle callback" : "timeout"}: ${problem}`);
}
check("pictures are kept in idle batches of at most four, skip kept ones, drop replaced ones and stop on navigation", [
  ...await pictureKeepProblems(true),
  ...await pictureKeepProblems(false),
]);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);

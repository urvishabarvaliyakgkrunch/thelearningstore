// src/lib/wpInflight.ts
// The SAME public WP read asked twice at the same moment (a cold product page: generateMetadata and the page body both read
// product-view; React cache() is not shared between them, and a cold "use cache" entry lets both through) = ONE call to WP.
// Inside "use cache" no promise of another request may be awaited, so a second caller polls the stored answer with its OWN timer.
type Stored = { status: number; statusText: string; headers: [string, string][]; body: ArrayBuffer };
type Entry = { result?: Stored | "failed"; until: number };

const entries = new Map<string, Entry>();
const KEEP_MS = 5_000; // a good answer stays shareable a moment (the remote cache write of the first caller may still be on its way)
const POLL_MS = 50;
const SKIP_HEADERS = new Set(["content-length", "content-encoding", "transfer-encoding"]); // the body is already decoded

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const toResponse = (s: Stored) => new Response(s.body.slice(0), { status: s.status, statusText: s.statusText, headers: s.headers });

function prune(now: number) {
  for (const [url, e] of entries) if (e.result && e.until <= now) entries.delete(url);
}

// run = the real call. onLate = thrown when a waiter would pass its deadline (WpDeadlineError of the caller).
export async function shareRead(url: string, deadline: number, run: () => Promise<Response>, onLate: () => Error): Promise<Response> {
  prune(Date.now());
  const hit = entries.get(url);
  if (hit) {
    while (!hit.result) {
      if (Date.now() + POLL_MS > deadline) throw onLate();
      await wait(POLL_MS);
    }
    // the first caller got no answer at all (network error, its deadline): this caller asks by itself
    return hit.result === "failed" ? run() : toResponse(hit.result);
  }
  const entry: Entry = { until: Infinity };
  entries.set(url, entry);
  try {
    const res = await run();
    const stored: Stored = {
      status: res.status,
      statusText: res.statusText,
      headers: [...res.headers].filter(([k]) => !SKIP_HEADERS.has(k.toLowerCase())),
      body: await res.arrayBuffer(),
    };
    entry.result = stored;
    // waiters of THIS moment share any answer (also a 429: no second call into a block); later callers only a good one
    entry.until = Date.now() + (res.ok ? KEEP_MS : 0);
    return toResponse(stored);
  } catch (err) {
    entry.result = "failed";
    entry.until = Date.now();
    throw err;
  }
}

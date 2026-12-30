// src/lib/wpFetch.ts
// Every server-side read of the WordPress host goes through here (WooCommerce Store API, WPGraphQL).
// Protects the WP host and the page build:
//  - max 2 calls at once (builds and crawler bursts otherwise get 429 "Too many requests")
//  - a 429 pauses all calls of this process, then retries; 503 and 500/502/504 (reads only) are retried with backoff
//  - deadlineMs: the WHOLE call (waiting for a slot + request + retries) must end in time, else WpDeadlineError.
//    Needed inside "use cache": Next gives a cache fill 50 s while it renders a page, a slower call fails the build.
//  - "bad request" memory: a public GET answered 400/401/403/404/405/410 is remembered 1 hour (see below)
//  - the same public GET asked twice at the same moment shares one call (lib/wpInflight.ts)
// Inside "use cache" no promise of another request may be awaited, so every waiter polls with its OWN timer.
import { hideWpResponse } from "@/lib/hideWp";
import { logWpCall } from "@/lib/wpLog";
import { realStatus, withClientUa } from "@/lib/wpClient";
import { shareRead } from "@/lib/wpInflight";

const MAX_TRIES = 5;
const RETRY_READ_STATUS = new Set([500, 502, 504]);
const MAX_PARALLEL = 2;
// Connection-level failures worth asking again (reads only)
const RETRY_NETWORK_CODES = new Set(["UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET", "ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EAI_AGAIN"]);
const MAX_NETWORK_TRIES = 3;
const BLOCK_PAUSE_MS = 8_000; // was 30 s: longer than the 20 s call deadline, so the page failed instead of retrying
// `next dev`: a "use cache" call that is silent for 10 s is run a SECOND time by Next's hang check (= one more WP call) and reported
// as a deadlock. So in dev nothing waits long: a slot is waited for 3 s at most (then the call goes anyway), and a 429 is not waited
// out or retried: until the pause is over every call is answered 429 here, without asking the host.
const DEV = process.env.NODE_ENV === "development";
const DEV_SLOT_WAIT_MS = 3_000;
const DEV_MAX_TRIES = 2;
// `next build`: a 429 is NOT waited out (no 8 s pause + retry). Next gives a cache fill 50 s while it prerenders; a page with
// many WP reads waiting out several 429s ran past that and FAILED THE DEPLOY. Failing fast gives the 1-minute "failed"
// fallback instead, and the page is built on its first visit. Every build call also gets a 25 s deadline.
const BUILD = process.env.NEXT_PHASE === "phase-production-build";
const BUILD_DEADLINE_MS = 25_000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class WpDeadlineError extends Error {
  constructor() {
    super("WordPress call ran past its deadline");
    this.name = "WpDeadlineError";
  }
}

// A wait that would end past the deadline throws at once: no point in waiting first
function waitBefore(ms: number, deadline: number) {
  if (Date.now() + ms > deadline) throw new WpDeadlineError();
  return wait(ms);
}

let active = 0;
let pausedUntil = 0;

async function acquire(deadline: number) {
  const devLimit = DEV ? Date.now() + DEV_SLOT_WAIT_MS : Infinity;
  for (;;) {
    const now = Date.now();
    if (now >= deadline) throw new WpDeadlineError();
    if (!DEV && now < pausedUntil) {
      await waitBefore(pausedUntil - now, deadline);
      continue;
    }
    if (active < MAX_PARALLEL || now >= devLimit) {
      active++;
      return;
    }
    await waitBefore(50, deadline);
  }
}

function release() {
  active--;
}

function blocked(res: Response) {
  const asked = Number(res.headers.get("retry-after")) * 1000;
  pausedUntil = Math.max(pausedUntil, Date.now() + (asked > 0 ? Math.min(asked, 120_000) : BLOCK_PAUSE_MS));
}

// For WP callers that do not go through wpFetch (the cart relay): share the same host pause.
// hostPaused() = the host blocked this instance a moment ago, do not ask it now. noteHostBlock() = it just answered 429.
export const hostPaused = () => Date.now() < pausedUntil;
export const noteHostBlock = (res: Response) => blocked(res);

// ---- "Bad request" memory ---------------------------------------------------------------------------------------
// Shared hosts answer 429 to a whole IP after many 404/403 answers. The same missing product / page asked again and
// again could block the site for everyone. A PUBLIC read (GET, no login / cart / nonce header) answered with one of
// these statuses is kept for 1 hour and answered from memory. 429 / 5xx are never kept (busy, retried instead),
// nor anything per-user. Plain data is stored (never a promise), so a "use cache" function can read it safely.
const REMEMBER_STATUS = new Set([400, 401, 403, 404, 405, 410]);
const REMEMBER_MS = 60 * 60 * 1000; // 1 h (was 10 min): WP changes reach Next only by the manual clear, which forgets these too
const REMEMBER_MAX = 5000;
const REMEMBER_BODY_MAX = 4000;
type BadAnswer = { status: number; body: string; contentType: string; until: number };
const badAnswers = new Map<string, BadAnswer>();

const PRIVATE_HEADERS = ["authorization", "cart-token", "nonce", "x-wp-nonce", "cookie"];

function isPublicGet(init?: RequestInit): boolean {
  const method = (init?.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") return false;
  if (!init?.headers) return true;
  const headers = new Headers(init.headers);
  return !PRIVATE_HEADERS.some((name) => headers.has(name));
}

function rememberedAnswer(url: string): Response | null {
  const hit = badAnswers.get(url);
  if (!hit) return null;
  if (hit.until <= Date.now()) {
    badAnswers.delete(url);
    return null;
  }
  return new Response(hit.body, { status: hit.status, headers: { "Content-Type": hit.contentType, "X-Remembered": "1" } });
}

async function remember(url: string, res: Response): Promise<Response> {
  const body = (await res.text()).slice(0, REMEMBER_BODY_MAX);
  const contentType = res.headers.get("content-type") ?? "application/json";
  if (badAnswers.size >= REMEMBER_MAX) {
    const oldest = badAnswers.keys().next().value; // Map keeps insertion order
    if (oldest !== undefined) badAnswers.delete(oldest);
  }
  badAnswers.set(url, { status: res.status, body, contentType, until: Date.now() + REMEMBER_MS });
  return new Response(body, { status: res.status, headers: { "Content-Type": contentType } });
}

// Forget remembered bad answers, e.g. after /api/revalidate (a product or page was just added in WP)
export function forgetBadAnswers(match?: string): void {
  if (!match) {
    badAnswers.clear();
    return;
  }
  for (const url of badAnswers.keys()) if (url.includes(match)) badAnswers.delete(url);
}

// timeoutMs: time allowed for the request itself, counted from when it is SENT (a caller's AbortSignal.timeout would
// already run out while the call waits for a slot). deadlineMs: time allowed for everything, waiting included.
// label: name of the call in the dev log (lib/wpLog.ts)
// keepOrigin: leave WP links as they are (only for links the visitor must open on WP, e.g. file downloads)
export type WpFetchInit = RequestInit & { timeoutMs?: number; deadlineMs?: number; label?: string; keepOrigin?: boolean };

function sendInit(init: WpFetchInit | undefined, deadline: number): RequestInit {
  const { timeoutMs, deadlineMs: _deadline, label: _label, keepOrigin: _keep, ...given } = init ?? {}; // eslint-disable-line @typescript-eslint/no-unused-vars
  const rest: RequestInit = { ...given, headers: withClientUa(given.headers) };
  const left = deadline - Date.now();
  const hasDeadline = deadline !== Infinity; // the caller's deadlineMs, or the 25 s build default (wpFetchRaw)
  if (hasDeadline && left <= 0) throw new WpDeadlineError();
  const limit = Math.min(timeoutMs || Infinity, hasDeadline ? left : Infinity);
  if (limit === Infinity) return rest;
  const timeout = AbortSignal.timeout(limit);
  return { ...rest, signal: rest.signal ? AbortSignal.any([rest.signal, timeout]) : timeout };
}

// Every answer has the WP address removed (hideWp.ts): cached data and pages never carry it to the browser
export async function wpFetch(url: string, init?: WpFetchInit): Promise<Response> {
  const res = await wpFetchRaw(url, init);
  return init?.keepOrigin ? res : hideWpResponse(res);
}

let lastDetailLog = 0;

async function wpFetchRaw(url: string, init?: WpFetchInit): Promise<Response> {
  const publicGet = isPublicGet(init);
  if (publicGet) {
    const remembered = rememberedAnswer(url);
    if (remembered) return remembered;
  }
  const deadlineMs = init?.deadlineMs ?? (BUILD ? BUILD_DEADLINE_MS : 0);
  const deadline = deadlineMs ? Date.now() + Math.min(deadlineMs, BUILD ? BUILD_DEADLINE_MS : Infinity) : Infinity;
  // the same public read asked at the same moment (page metadata + page body) = one call to WP (lib/wpInflight.ts)
  return publicGet
    ? shareRead(url, deadline, () => sendWp(url, init, deadline, true), () => new WpDeadlineError())
    : sendWp(url, init, deadline, false);
}

async function sendWp(url: string, init: WpFetchInit | undefined, deadline: number, publicGet: boolean): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const isRead = method === "GET" || method === "HEAD";
  for (let attempt = 1; ; attempt++) {
    await acquire(deadline);
    if (DEV && Date.now() < pausedUntil) {
      release();
      return Response.json({ message: "The shop is busy right now. Please try again in a moment." }, { status: 429 });
    }
    let res: Response;
    let networkPause = 0;
    try {
      const started = Date.now();
      res = realStatus(await fetch(url, sendInit(init, deadline))); // WP's soft 200 + X-TLS-Status back to the real 4xx
      logWpCall(url, init?.label, res.status, started);
      // Set the cooldown before releasing the slot, including on the last try
      if (res.status === 429 && !BUILD) {
        console.warn(`[wp-429] host rate limit (retry-after: ${res.headers.get("retry-after") ?? "none"}, server: ${res.headers.get("server") ?? "?"}) on ${url}: all WP calls of this instance pause`);
        // Who answered 429 (CDN / Apache / security module)? Headers + start of the body, for the host's support. Max 1 per 30 s.
        if (Date.now() - lastDetailLog > 30_000) {
          lastDetailLog = Date.now();
          const hdr = ["server", "x-provided-by", "x-via", "x-cdn-cache-status", "x-sucuri-id", "cf-ray", "x-imunify", "content-type", "retry-after"]
            .map((k) => [k, res.headers.get(k)] as const).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(" | ");
          const body = await res.clone().text().then((t) => t.replace(/\s+/g, " ").slice(0, 400), () => "(body unreadable)");
          console.warn(`[wp-429-detail] ${method} ${url} headers: ${hdr || "none"} | body: ${body || "(empty)"}`);
        }
        blocked(res);
      }
    } catch (err) {
      // Network/TLS failures arrive as a bare "fetch failed" with no URL: say which call it was
      const code = (err as { cause?: { code?: string } })?.cause?.code;
      // A busy / slow staging host often drops the connection once: a READ is asked again (never a POST, never a caller's own timeout)
      const pause = Math.min(1000 * 2 ** (attempt - 1), 8000) + Math.random() * 500;
      if (isRead && code && RETRY_NETWORK_CODES.has(code) && attempt < MAX_NETWORK_TRIES && Date.now() + pause <= deadline) {
        console.warn(`[wpFetch] retry ${attempt}/${MAX_NETWORK_TRIES - 1} ${url} - ${code}`);
        networkPause = pause;
      } else {
        // warn, not error: every caller catches this and shows its empty fallback (a red dev overlay would only alarm)
        console.warn(`[wpFetch] FAILED ${url} - ${code ?? (err as Error)?.message ?? err}`);
        throw err;
      }
      res = undefined as unknown as Response;
    } finally {
      release();
    }
    if (networkPause) {
      await wait(networkPause);
      continue;
    }
    // A POST (cart, order) must never be sent twice: only reads retry on 5xx
    const retry = (res.status === 429 && !BUILD && !DEV) || res.status === 503 || (isRead && RETRY_READ_STATUS.has(res.status));
    if (!retry || attempt >= (DEV ? DEV_MAX_TRIES : MAX_TRIES)) {
      return publicGet && REMEMBER_STATUS.has(res.status) ? remember(url, res) : res;
    }
    // 429: every call of this process waits out the block (acquire), no retry into it
    // 429: ONE retry after the pause (more tries into a running block only count against us); then the caller's fallback
    if (res.status === 429) {
      if (attempt >= 2) return res;
      continue;
    }
    // 503: Retry-After if sent, else 1s, 2s, 4s... (+ random so parallel calls do not retry together)
    const asked = Number(res.headers.get("retry-after")) * 1000;
    const pause = Math.min(asked || 1000 * 2 ** (attempt - 1), 15000) + Math.random() * 500;
    // No time left for another try: the busy answer goes back to the caller (not ok, so handled as a failure)
    if (Date.now() + pause > deadline) return res;
    await wait(pause);
  }
}

// Like Promise.all(items.map(fn)) but only `limit` run at the same time (keeps us under the host's rate limit)
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      out[index] = await fn(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

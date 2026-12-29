// src/lib/keepLastGood.ts
// A WP read that FAILED (host 429, 5xx, timeout) must never be stored as a cache entry: a cached failure REPLACES the last
// good copy, so after a cache clear (or the daily refresh) a busy host turned a working page into "Try again" / an empty section.
// Pattern:
//  - the "use cache" function THROWS a WpBusyError instead of returning a fallback. Next stores nothing for a call that throws:
//    in a background refresh the OLD copy keeps being served and the next visit tries again.
//  - the plain (not cached) wrapper the page calls catches it with orFallback(): the visitor gets the fallback, and the page
//    render is marked short-lived (1 min, cacheLife("failed")), so a page built on a failure is not kept for days.
// Cached functions that call other cached functions must let the error through (no orFallback inside "use cache").
// The error crossing a "use cache" boundary can arrive redacted in production, so orFallback catches any error, not by class.
import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";

export class WpBusyError extends Error {
  constructor(what: string) {
    super(`WordPress did not answer: ${what}`);
    this.name = "WpBusyError";
  }
}

// Only to pass the short "failed" lifetime on to the page that renders the fallback
async function shortLived(): Promise<number> {
  "use cache";
  cacheLife("failed");
  return 0;
}

const BUILD = process.env.NEXT_PHASE === "phase-production-build";

// For page parts with no own "Try again" state (content body, page titles, checkout settings): outside `next build` the failure
// goes up to the page, so the page render fails and the last good page copy stays (a fallback render would REPLACE it).
// At build the fallback is used: one 429 must not fail the deploy (the page is short-lived and rebuilt on a later visit).
export function lastGoodOr<T>(read: Promise<T>, fallback: T, label: string): Promise<T> {
  return BUILD ? orFallback(read, fallback, label) : read;
}

export async function orFallback<T>(read: Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await read;
  } catch (err) {
    unstable_rethrow(err); // Next's own control errors (prerender abort, notFound ...) are not a WP failure
    console.warn(`[wp-busy] ${label}: ${(err as Error)?.message ?? err} (nothing cached, the last good copy stays)`);
    await shortLived();
    return fallback;
  }
}

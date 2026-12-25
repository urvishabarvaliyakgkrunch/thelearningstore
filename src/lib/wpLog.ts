// src/lib/wpLog.ts
// Dev only: one terminal line per REAL WordPress call, so page-wise call counts can be checked ("[wp] ... -> 200 in 812ms").
// A cache hit makes no call, so no line. process.stdout, not console: `next dev` replays console lines of a cached
// function on every cache hit (with a "Cache" label), which looks like a new call on every refresh.
import { appendFileSync } from "node:fs";
import { join } from "node:path";

const ON = process.env.NODE_ENV === "development";

export function logWpCall(url: string, label: string | undefined, status: number | string, startedMs: number) {
  if (!ON) return;
  let name = label ?? url;
  if (!label) {
    try {
      const u = new URL(url);
      name = u.pathname.replace(/^\/wp-json/, "") + u.search;
    } catch {
      /* keep the url */
    }
  }
  const line = `[wp] ${name} -> ${status} in ${Date.now() - startedMs}ms\n`;
  process.stdout.write(line);
  // also in .next/dev/logs/wp-calls.log, so calls per page can be counted without the dev terminal
  try {
    appendFileSync(join(process.cwd(), ".next", "dev", "logs", "wp-calls.log"), `${new Date().toISOString()} ${line}`);
  } catch {
    /* no log folder: terminal line only */
  }
}

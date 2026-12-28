// tools/warmup.mjs
// Warms the Next.js cache after a deploy / revalidate: visits the shop pages once so the first REAL visitor never waits for
// WordPress (a cold category = one slow WP shop-view call). Plain category URLs only (no filters), shallow + biggest first.
//
//   node tools/warmup.mjs                       -> live site, top 40 pages, one at a time, 1.5 s apart (gentle on WordPress)
//   node tools/warmup.mjs --site=http://localhost:3000 --wp=https://localhost.thelearningstore2312.com
//   node tools/warmup.mjs --max=150 --levels=4 --concurrency=2 --delay=300   (more, faster: only when WP is idle)
//
// Run it right after "Deploy" or after /api/revalidate. It only reads public pages: safe to run any time, but keep
// --concurrency low (WP is the slow part, ~0.9 s per cold call on staging).
// Do NOT run on every cron tick: a page that is already cached answers from the CDN in ms, that part is free.

const args = process.argv.slice(2);
const opt = (name, def) => args.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? def;
const site = opt("site", process.env.NEXT_PUBLIC_SITE_URL || "https://thelearningstore.vercel.app").replace(/\/$/, "");
const wp = opt("wp", process.env.WP_URL || "https://thelearningstore-ie.stackstaging.com").replace(/\/$/, "");
const max = Number(opt("max", 40));
const levels = Number(opt("levels", 3)); // category depth: shop-by-category = 1, its children = 2 ...
const concurrency = Math.max(1, Number(opt("concurrency", 1)));
const delay = Number(opt("delay", 1500)); // ms pause between pages (gentle: the WP host answers 429 to bursts)

const EXCLUDED = ["uncategorized", "discount-allowed", "paint-adhesives"]; // same list as ShopView.tsx
const ROOTS = ["shop-by-category", "special-offers"];

async function getCategories() {
  const res = await fetch(`${wp}/wp-json/tls-shop/v1/shop-view?part=global`, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`WP shop-view global answered ${res.status}`);
  return (await res.json()).cats ?? [];
}

const cats = await getCategories();
const byId = new Map(cats.map((c) => [c.id, c]));
const depth = (c) => { let d = 1; for (let p = byId.get(c.parent); p; p = byId.get(p.parent)) d++; return d; };
const root = (c) => { let x = c; while (byId.get(x.parent)) x = byId.get(x.parent); return x; };

const targets = cats
  .filter((c) => c.count > 0 && !EXCLUDED.includes(c.slug) && ROOTS.includes(root(c).slug) && depth(c) <= levels && c.permalink)
  .sort((a, b) => depth(a) - depth(b) || b.count - a.count)
  .slice(0, max)
  .map((c) => new URL(c.permalink).pathname);

const paths = ["/shop/", "/new-products/", "/brands/", ...targets];
console.log(`Warming ${paths.length} pages on ${site} (${concurrency} at a time)\n`);

let i = 0, hit = 0, miss = 0, fail = 0;
async function worker() {
  while (i < paths.length) {
    const path = paths[i++];
    const t = Date.now();
    try {
      // A non-200 (429 / 5xx / 404 from a failed WP read) is asked again after a growing pause, up to 3 times: the site does not cache a failed view
      let res;
      for (let attempt = 1; ; attempt++) {
        res = await fetch(site + path, { signal: AbortSignal.timeout(60_000), headers: { "User-Agent": "tls-warmup" } });
        await res.arrayBuffer();
        if (res.ok || attempt >= 3) break;
        console.log(`${res.status} retry ${attempt}/2 in ${attempt * 10}s  ${path}`);
        await new Promise((r) => setTimeout(r, attempt * 10_000));
      }
      const cache = res.headers.get("x-vercel-cache") ?? "-";
      if (!res.ok) fail++; else if (cache === "HIT") hit++; else miss++;
      console.log(`${res.status} ${cache.padEnd(5)} ${String(Date.now() - t).padStart(5)} ms  ${path}`);
    } catch (e) {
      fail++;
      console.log(`ERR   ${path}  ${e.message}`);
    }
    if (delay) await new Promise((r) => setTimeout(r, delay));
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));
console.log(`\nDone: ${miss} warmed now, ${hit} were already cached, ${fail} failed.`);

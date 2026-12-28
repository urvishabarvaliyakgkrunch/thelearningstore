// tools/warmup.mjs
// Warms the Next.js cache after a deploy / revalidate, so the first REAL visitor never waits for WordPress.
// The page list comes from the live home page itself (mega menu categories, header / footer pages, home slider products,
// brands page), so it is exactly what visitors click first, and the script needs no WP call of its own.
//
//   node tools/warmup.mjs                                    -> live site, every link found (max 150), one at a time
//   node tools/warmup.mjs --site=http://localhost:3000 --max=40
//   node tools/warmup.mjs --products=0                       -> categories and pages only
//   node tools/warmup.mjs --per-cat=0                        -> no products taken from the category pages
//
// Gentle on purpose: the WP host rate-limits our server (429). One page at a time, 1.5 s apart; a page that answers slowly
// (> 6 s = WP was busy) or not 200 makes the script rest 20 s and try that page once more at the end.
// Do NOT run on every cron tick: a page that is already cached answers from the CDN in ms, that part is free.

const args = process.argv.slice(2);
const opt = (name, def) => args.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? def;
const site = opt("site", process.env.NEXT_PUBLIC_SITE_URL || "https://thelearningstore.vercel.app").replace(/\/$/, "");
const max = Number(opt("max", 150));
const withProducts = opt("products", "1") !== "0";
const perCat = Number(opt("per-cat", 4)); // first products of each warmed category page join the queue
const delay = Number(opt("delay", 1500)); // ms between pages
const SLOW_MS = 6000; // slower than this = WP was busy: rest before the next page
const REST_MS = 20000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  const t = Date.now();
  const res = await fetch(site + path, { signal: AbortSignal.timeout(90_000), headers: { "User-Agent": "tls-warmup", "Accept-Encoding": "gzip, br" } });
  const body = await res.text();
  return { res, body, ms: Date.now() - t };
}

// Links of the home page, in the order a visitor meets them: fixed pages, categories (shallow first), then products
async function collect() {
  const { body } = await get("/");
  const hrefs = [...body.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
  const keep = (h) => h.endsWith("/") && !/^\/(cart|checkout|my-account|wishlist|compare-products|api|media|_next|search)\//.test(h);
  const uniq = [...new Set(hrefs.filter(keep))];
  const cats = uniq.filter((h) => h.startsWith("/product-category/")).sort((a, b) => a.split("/").length - b.split("/").length);
  const products = withProducts ? uniq.filter((h) => h.startsWith("/product/")) : [];
  const pages = uniq.filter((h) => !h.startsWith("/product-category/") && !h.startsWith("/product/"));
  return [...new Set(["/shop/", "/new-products/", "/brands/", ...pages, ...cats, ...products])].slice(0, max);
}

const paths = await collect();
const queue = [...paths]; // grows with the first products of each category page (up to max)
console.log(`Warming ${paths.length} pages on ${site} (one at a time; + up to ${perCat} products per category, max ${max})\n`);

let hit = 0, warmed = 0, fail = 0;
const again = [];
async function visit(path, last) {
  try {
    const { res, body, ms } = await get(path);
    const cache = res.headers.get("x-vercel-cache") ?? "-";
    // a 404 is a wrong link, not a busy WP: reported, never retried
    if (res.status === 404) {
      fail++;
      console.log(`404 ${String(ms).padStart(16)} ms  ${path}  (link points to a page that does not exist)`);
      return;
    }
    const broken = !res.ok || body.includes("could not be loaded");
    console.log(`${res.status} ${cache.padEnd(9)} ${String(ms).padStart(6)} ms  ${path}${broken ? "  (failed)" : ""}`);
    // the first products of a category page join the queue: found in the HTML we already have (no extra call to find them)
    if (!broken && withProducts && perCat > 0 && path.startsWith("/product-category/")) {
      const found = [...new Set([...body.matchAll(/href="(\/product\/[^"#?]+\/)"/g)].map((m) => m[1]))].slice(0, perCat);
      for (const p of found) if (!queue.includes(p) && queue.length < max) queue.push(p);
    }
    if (broken || ms > SLOW_MS) {
      if (!last && broken) again.push(path);
      else if (broken) fail++;
      console.log(`   WP busy: resting ${REST_MS / 1000} s`);
      await wait(REST_MS);
      if (!broken) warmed++;
      return;
    }
    if (cache === "HIT") hit++;
    else warmed++;
  } catch (e) {
    if (!last) again.push(path);
    else fail++;
    console.log(`ERR ${path}  ${e.message}`);
    await wait(REST_MS);
  }
}

for (let i = 0; i < queue.length; i++) {
  await visit(queue[i], false);
  if (delay) await wait(delay);
}
if (again.length) console.log(`\nTrying ${again.length} failed pages once more`);
for (const path of again) {
  await visit(path, true);
  if (delay) await wait(delay);
}
console.log(`\nDone: ${warmed} warmed now, ${hit} were already cached, ${fail} still failing.`);

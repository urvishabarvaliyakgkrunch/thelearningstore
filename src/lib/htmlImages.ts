// src/lib/htmlImages.ts
// Images inside WordPress HTML (blog text, pages, product description) go through the same Next.js image
// optimizer as every other image (WebP, q90, responsive widths) instead of loading the original file.
// Widths and quality must be the ones in next.config.ts (deviceSizes / imageSizes / qualities).
const WIDTHS = [640, 1080, 1320];
const QUALITY = 90;
const IMG = /<img\b[^>]*>/gi;

const optimized = (src: string, w: number) => `/_next/image/?url=${encodeURIComponent(src)}&w=${w}&q=${QUALITY}`;
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}=("([^"]*)"|'([^']*)')`, "i"));
const drop = (tag: string, name: string) => tag.replace(new RegExp(`\\s${name}=("[^"]*"|'[^']*')`, "gi"), "");

// Only our own /media/ files that are not SVG / GIF (the optimizer would break an animation)
const canOptimize = (src: string) => src.startsWith("/media/") && !/\.(svg|gif)(\?|$)/i.test(src);

export function optimizeHtmlImages(html: string): string {
  return html.replace(IMG, (tag) => {
    const m = attr(tag, "src");
    const src = m ? m[2] ?? m[3] : "";
    if (!src || !canOptimize(src)) return tag;
    const srcset = WIDTHS.map((w) => `${optimized(src, w)} ${w}w`).join(", ");
    let out = drop(drop(drop(tag, "src"), "srcset"), "sizes");
    out = out.replace(/<img\b/i, `<img src="${optimized(src, WIDTHS[1])}" srcset="${srcset}" sizes="(max-width: 1100px) 100vw, 1100px"`);
    if (!attr(out, "loading")) out = out.replace(/<img\b/i, '<img loading="lazy" decoding="async"');
    return out;
  });
}

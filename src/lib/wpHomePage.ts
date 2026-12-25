// src/lib/wpHomePage.ts
// Home page ACF (WP: Pages > Homepage): hero + section titles (TOP SELLERS / New Products).
// No WP call of its own: the fields ride on the layout GraphQL call (wpLayout.ts), so the whole home page needs
// 2 WP calls cold (layout + product sliders). Tag home-page clears the layout entry too.
import { decode } from "@/lib/html";
import { acfImage, toPath } from "@/lib/wpGraphql";
import { getLayout } from "@/lib/wpLayout";
import type { Hero } from "@/types/home";

export type HomePage = { hero: Hero; topSellersTitle: string; newProductsTitle: string };

// WP did not answer: nothing shown (empty title = heading hidden), the layout is asked again in a minute
const EMPTY: HomePage = { hero: { image: "", title: [], tagline: "", buttons: [], tiles: [] }, topSellersTitle: "", newProductsTitle: "" };

export async function getHomePage(): Promise<HomePage> {
  const h = (await getLayout()).home;
  if (!h?.heroImage) return EMPTY;
  return {
    hero: {
      image: acfImage(h.heroImage),
      title: decode(h.heroTitle ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
      tagline: h.heroTagline ?? "",
      buttons: (h.heroButtons ?? []).map((b) => ({ title: b.title, href: toPath(b.url) })),
      tiles: (h.heroSideTiles ?? []).map((t) => ({ href: toPath(t.url), alt: t.alt, image: acfImage(t.image) })),
    },
    topSellersTitle: decode(h.topSellersTitle ?? ""),
    newProductsTitle: decode(h.newProductsTitle ?? ""),
  };
}

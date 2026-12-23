// src/lib/wpMenus.ts
// WP menus by theme location: MENU_1 = header right menu, MENU_2 = footer (top level = column title, children = links).
import { cacheLife, cacheTag } from "next/cache";
import { FOOTER_TAG, GLOBAL_TAG, HEADER_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { toPath, wpQuery } from "@/lib/wpGraphql";
import footerStatic from "@/data/footer.json";
import type { MenuLink, SiteMenus } from "@/types/global";

const QUERY = `{ menus(first:10){ nodes{ locations menuItems(first:100){ nodes{ id parentId label uri } } } } }`;

type Item = { id: string; parentId: string | null; label: string; uri: string };
type Res = { menus: { nodes: { locations: string[]; menuItems: { nodes: Item[] } }[] } };

const link = (i: Item): MenuLink => ({ name: decode(i.label), href: toPath(i.uri) });

const fallback: SiteMenus = {
  right: [
    { name: "Contact Us", href: "/contact-us/" },
    { name: "Blog", href: "/craft-ideas-latest-product-news-from-the-learning-store/" },
  ],
  footer: footerStatic.columns.map((c) => ({ title: c.title, links: c.links })),
};

export async function getMenus(): Promise<SiteMenus> {
  "use cache: remote";
  cacheTag(GLOBAL_TAG, HEADER_TAG, FOOTER_TAG);
  try {
    const nodes = (await wpQuery<Res>(QUERY)).menus.nodes;
    const at = (loc: string) => nodes.find((m) => m.locations.includes(loc))?.menuItems.nodes ?? [];
    const right = at("MENU_1").filter((i) => !i.parentId).map(link);
    const items = at("MENU_2");
    const footer = items
      .filter((i) => !i.parentId)
      .map((p) => ({ title: decode(p.label), links: items.filter((c) => c.parentId === p.id).map(link) }));
    if (!right.length || !footer.length) throw new Error("menus not assigned");
    cacheLife("weeks");
    return { right, footer };
  } catch {
    cacheLife("failed");
    return fallback;
  }
}

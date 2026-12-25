// src/lib/wpCategoryMenu.ts
// Header mega menu + home category grid from the categories of the ONE layout call (wpLayout.ts). Same rule as the
// theme: only terms with a sort_order, ordered by it then by name. A panel without children gets "View all X".
import { decode } from "@/lib/html";
import { getLayout } from "@/lib/wpLayout";
import type { HomeCategory, MenuPanel } from "@/types/home";

type Node = { name: string; categorySort?: { sortOrder?: number | null } | null };
function sorted<T extends Node>(nodes: T[]): T[] {
  return nodes
    .filter((n) => n.categorySort?.sortOrder != null)
    .sort((a, b) => a.categorySort!.sortOrder! - b.categorySort!.sortOrder! || a.name.localeCompare(b.name));
}

export async function getCategoryPanels(): Promise<MenuPanel[]> {
  return sorted((await getLayout()).categories).map((p) => {
    const title = decode(p.name);
    const subs = sorted(p.children.nodes).map((c) => ({ name: decode(c.name), href: c.uri }));
    return { slug: p.slug, title, href: p.uri, subs: subs.length ? subs : [{ name: `View all ${title}`, href: p.uri }] };
  });
}

// Home page category grid: the same categories (no extra WP call)
export async function getHomeCategories(): Promise<HomeCategory[]> {
  return sorted((await getLayout()).categories).map((n) => ({
    name: decode(n.name),
    href: n.uri,
    image: n.image?.sourceUrl || "/wp-content/uploads/woocommerce-placeholder.png",
  }));
}

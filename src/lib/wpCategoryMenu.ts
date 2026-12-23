// src/lib/wpCategoryMenu.ts
// Header mega menu from WP product categories (one GraphQL call): same rule as the theme,
// only terms with a sort_order, ordered by it then by name. A panel without children gets "View all X".
import { cacheLife, cacheTag } from "next/cache";
import { CATEGORIES_TAG, GLOBAL_TAG, MAIN_MENU_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { wpQuery } from "@/lib/wpGraphql";
import categoriesStatic from "@/data/categories.json";
import type { MenuPanel } from "@/types/home";

const QUERY = `query($parent:Int!){ productCategories(first:100, where:{parent:$parent, hideEmpty:false}){
  nodes{ slug name uri categorySort{sortOrder} children(first:100){ nodes{ name uri categorySort{sortOrder} } } } } }`;

type Sort = { sortOrder?: number | null } | null;
type Node = { name: string; uri: string; categorySort?: Sort };
type Res = { productCategories: { nodes: (Node & { slug: string; children: { nodes: Node[] } })[] } };

function sorted<T extends Node>(nodes: T[]): T[] {
  return nodes
    .filter((n) => n.categorySort?.sortOrder != null)
    .sort((a, b) => a.categorySort!.sortOrder! - b.categorySort!.sortOrder! || a.name.localeCompare(b.name));
}

export async function getCategoryPanels(): Promise<MenuPanel[]> {
  "use cache: remote";
  cacheTag(GLOBAL_TAG, MAIN_MENU_TAG, CATEGORIES_TAG);
  try {
    const parent = Number(process.env.HOME_CATEGORIES_PARENT_ID ?? 11959);
    const nodes = (await wpQuery<Res>(QUERY, { parent })).productCategories.nodes;
    const panels = sorted(nodes).map((p) => {
      const title = decode(p.name);
      const subs = sorted(p.children.nodes).map((c) => ({ name: decode(c.name), href: c.uri }));
      return { slug: p.slug, title, href: p.uri, subs: subs.length ? subs : [{ name: `View all ${title}`, href: p.uri }] };
    });
    if (!panels.length) throw new Error("no sorted categories");
    cacheLife("weeks");
    return panels;
  } catch {
    cacheLife("failed");
    return categoriesStatic;
  }
}

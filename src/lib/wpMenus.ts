// src/lib/wpMenus.ts
// WP menus by theme location, mapped from the ONE layout call (wpLayout.ts):
// MENU_1 = header right menu, MENU_2 = footer (top level = column title, children = links).
import { decode } from "@/lib/html";
import { toPath } from "@/lib/wpGraphql";
import { getLayout, type LayoutMenuItem } from "@/lib/wpLayout";
import type { MenuLink, SiteMenus } from "@/types/global";

const link = (i: LayoutMenuItem): MenuLink => ({ name: decode(i.label), href: toPath(i.uri) });

export async function getMenus(): Promise<SiteMenus> {
  const menus = (await getLayout()).menus;
  const at = (loc: string) => menus.find((m) => m.locations.includes(loc))?.items ?? [];
  const right = at("MENU_1").filter((i) => !i.parentId).map(link);
  const items = at("MENU_2");
  const footer = items
    .filter((i) => !i.parentId)
    .map((p) => ({ title: decode(p.label), links: items.filter((c) => c.parentId === p.id).map(link) }));
  return { right, footer };
}

// src/lib/categoryTree.ts
import type { Category, CategoryNode } from "@/types/shop";

// Flat WP list -> tree (one pass, in memory)
// The sidebar tree is a client component: its props go into the page (RSC payload). It shows names + links only, so the
// category descriptions (HTML, up to 66KB for one category) and images are left out: ~130KB less per shop page.
export function buildTree(cats: Category[]): CategoryNode[] {
  const byId = new Map<number, CategoryNode>(cats.map((c) => [c.id, { ...c, description: "", image: null, children: [] }]));
  const roots: CategoryNode[] = [];
  for (const node of byId.values()) {
    const parent = byId.get(node.parent);
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

// WP URL path -> category, e.g. ["shop-by-category","maths-and-numeracy"]
export const findByPath = (cats: Category[], segments: string[]) =>
  cats.find((c) => c.path === `/product-category/${segments.join("/")}/`) ?? null;

// Chain root -> category, used for the breadcrumb and for opening the sidebar tree
export function ancestors(cats: Category[], cat: Category): Category[] {
  const byId = new Map(cats.map((c) => [c.id, c]));
  const chain: Category[] = [];
  for (let c: Category | undefined = cat; c; c = byId.get(c.parent)) chain.unshift(c);
  return chain;
}

// Same order as the WP sidebar (menu order). Unknown ids keep their old (alphabetical) place at the end.
export function sortByOrder(cats: Category[], order: Record<string, number>): Category[] {
  if (!Object.keys(order).length) return cats;
  const rank = (c: Category) => order[String(c.id)] ?? Number.MAX_SAFE_INTEGER;
  return [...cats].sort((a, b) => rank(a) - rank(b));
}

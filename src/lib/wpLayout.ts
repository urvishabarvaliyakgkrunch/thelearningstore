// src/lib/wpLayout.ts
// Everything the layout shows on every page: ONE WPGraphQL call (options page "Global Header Footer" = logo, top bar,
// footer; the menus by theme location; the home hero) and, in parallel, the plugin route with the product categories
// under the home ACF field `home_categories_parent` (header mega menu + home category grid).
// wpGlobal.ts, wpMenus.ts and wpCategoryMenu.ts only map this answer. Incomplete read: kept 1 minute.
// WP / host busy: nothing is cached, the last good header / footer stays (lib/keepLastGood.ts).
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { CATEGORIES_TAG, FOOTER_TAG, GLOBAL_TAG, HEADER_TAG, HOME_PAGE_TAG, MAIN_MENU_TAG } from "@/lib/cacheTags";
import { WpBusyError, orFallback } from "@/lib/keepLastGood";
import { wpFetch } from "@/lib/wpFetch";
import { wpQuery } from "@/lib/wpGraphql";

type Img = { node?: { sourceUrl?: string | null; altText?: string | null } | null } | null;
export type LayoutHeader = {
  headerLogo?: Img;
  topBarPhone?: string; topBarPhoneText?: string; topBarLinks?: { title: string; url: string }[];
  beforeFooterLogo?: Img;
  beforeFooterAddress?: string; beforeFooterPhone?: string; beforeFooterDeliveryText?: string;
  beforeFooterSocial?: { name: string; url: string; icon: string }[];
  beforeFooterPayments?: { name: string; icon: string }[];
  footerNewsletterTitle?: string; footerNewsletterText?: string; footerCopyright?: string;
};
export type LayoutMenuItem = { id: string; parentId: string | null; label: string; uri: string };
type Sort = { sortOrder?: number | null } | null;
export type LayoutCategory = {
  slug: string; name: string; uri: string; image?: { sourceUrl?: string | null } | null; categorySort?: Sort;
  children: { nodes: { name: string; uri: string; categorySort?: Sort }[] };
};
// Home page ACF fields (hero + section titles) ride on the same call, so the home page needs no second GraphQL call
type HomeImg = { node?: { sourceUrl?: string | null } | null } | null;
export type LayoutHome = {
  heroTitle?: string; heroTagline?: string; heroButtons?: { title: string; url: string }[]; heroImage?: HomeImg;
  heroSideTiles?: { url: string; alt: string; image: HomeImg }[]; topSellersTitle?: string | null; newProductsTitle?: string | null;
};
export type Layout = { header: LayoutHeader | null; menus: { locations: string[]; items: LayoutMenuItem[] }[]; categories: LayoutCategory[]; home: LayoutHome | null };

const CATEGORY_FIELDS = `children(first:100, where:{hideEmpty:false}){ nodes{ slug name uri image{sourceUrl} categorySort{sortOrder}
  children(first:100){ nodes{ name uri categorySort{sortOrder} } } } }`;

const QUERY = `{
  globalHeaderFooter{ header{
    headerLogo{node{sourceUrl altText}}
    topBarPhone topBarPhoneText topBarLinks{title url}
    beforeFooterLogo{node{sourceUrl}} beforeFooterAddress beforeFooterPhone beforeFooterDeliveryText
    beforeFooterSocial{name url icon} beforeFooterPayments{name icon}
    footerNewsletterTitle footerNewsletterText footerCopyright
  } }
  menus(first:10){ nodes{ locations menuItems(first:100){ nodes{ id parentId label uri } } } }
  page(id:"home", idType:URI){ template{ ... on Template_TLSHomepage{ homePage{
    heroTitle heroTagline heroButtons{title url} heroImage{node{sourceUrl}} heroSideTiles{url alt image{node{sourceUrl}}}
    topSellersTitle newProductsTitle
  } } } }
}`;

// The categories are NOT in QUERY: WPGraphQL resolved them one by one (~1.2 s of a ~2.4 s call on staging). The plugin
// route tls-shop/v1/layout-categories gives the same JSON from one get_terms, read in parallel with QUERY.
// An old plugin without that route (404): the categories come from GraphQL as before (one more call after QUERY).
const PARENT_ID = String(Number(process.env.HOME_CATEGORIES_PARENT_ID ?? 11959)); // only when the home ACF field is empty
const HOME_CATS_QUERY = `{ page(id:"home", idType:URI){ template{ ... on Template_TLSHomepage{ homePage{
  homeCategoriesParent{ nodes{ ... on ProductCategory{ ${CATEGORY_FIELDS} } } } } } } } }`;
const FALLBACK_QUERY = `query($id:ID!){ productCategory(id:$id, idType:DATABASE_ID){ ${CATEGORY_FIELDS} } }`;

type Cats = { children?: { nodes: LayoutCategory[] } } | null;
type Res = {
  globalHeaderFooter?: { header?: LayoutHeader | null } | null;
  menus?: { nodes: { locations: string[]; menuItems: { nodes: LayoutMenuItem[] } }[] } | null;
  page?: { template?: { homePage?: LayoutHome } } | null;
};

const EMPTY: Layout = { header: null, menus: [], categories: [], home: null };

// null = the route is missing (404) or has no categories: use GraphQL.
// WP / host busy (429, 5xx, timeout) THROWS: no GraphQL instead (more calls into the rate limit)
async function readCategoriesRoute(): Promise<LayoutCategory[] | null> {
  const res = await wpFetch(`${process.env.WP_URL ?? ""}/wp-json/tls-shop/v1/layout-categories?parent=${PARENT_ID}`, { deadlineMs: 20_000, timeoutMs: 15_000 });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`layout-categories ${res.status}`);
  const d = (await res.json()) as { categories?: LayoutCategory[] };
  return Array.isArray(d.categories) && d.categories.length ? d.categories : null;
}

async function readCategoriesGraphql(): Promise<LayoutCategory[]> {
  const data = await wpQuery<{ page?: { template?: { homePage?: { homeCategoriesParent?: { nodes: Cats[] } | null } } } | null }>(HOME_CATS_QUERY, undefined, "layout-home-categories");
  const categories = data.page?.template?.homePage?.homeCategoriesParent?.nodes?.[0]?.children?.nodes ?? [];
  if (categories.length) return categories;
  return (await wpQuery<{ productCategory: Cats }>(FALLBACK_QUERY, { id: PARENT_ID }, "layout-categories")).productCategory?.children?.nodes ?? [];
}

// A failed read is not cached, and every page needs the layout: without this pause each page view would ask a busy WP again
const RETRY_AFTER_MS = 60_000;
let retryAt = 0;

async function readLayout(): Promise<Layout> {
  "use cache: remote";
  cacheTag(GLOBAL_TAG, HEADER_TAG, FOOTER_TAG, MAIN_MENU_TAG, CATEGORIES_TAG, HOME_PAGE_TAG);
  if (Date.now() < retryAt) throw new WpBusyError("layout (failed less than a minute ago)");
  try {
    const [data, fromRoute] = await Promise.all([wpQuery<Res>(QUERY, undefined, "layout"), readCategoriesRoute()]);
    const categories = fromRoute ?? (await readCategoriesGraphql());
    const layout: Layout = {
      header: data.globalHeaderFooter?.header ?? null,
      menus: (data.menus?.nodes ?? []).map((m) => ({ locations: m.locations, items: m.menuItems.nodes })),
      categories,
      home: data.page?.template?.homePage ?? null,
    };
    // something missing (options not exposed, menus not assigned, no categories, no hero): ask WP again soon
    if (!layout.header || !layout.menus.length || !categories.length || !layout.home?.heroImage) cacheLife("failed");
    else cacheLife("weeks");
    return layout;
  } catch (err) {
    retryAt = Date.now() + RETRY_AFTER_MS;
    throw new WpBusyError(`layout (${(err as Error)?.message ?? err})`);
  }
}
// Live site: a failed read THROWS. A page that is being rebuilt then fails and Next keeps its last good copy; an empty fallback here was
// saved INTO the rebuilt page = no menu / footer. Build and `next dev`: empty parts instead, one hiccup must not fail the deploy.
const KEEP_OLD_PAGE = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
export const getLayout = cache(() => (KEEP_OLD_PAGE ? readLayout() : orFallback(readLayout(), EMPTY, "layout"))); // one lookup per request

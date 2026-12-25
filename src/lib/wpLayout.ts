// src/lib/wpLayout.ts
// Everything the layout shows on every page in ONE WPGraphQL call (same idea as the MCG shop's global-layout):
// options page "Global Header Footer" (logo, top bar, footer), the menus by theme location, and the product
// categories under the home ACF field `home_categories_parent` (header mega menu + home category grid).
// wpGlobal.ts, wpMenus.ts and wpCategoryMenu.ts only map this answer. Failed / incomplete read: kept 1 minute.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { CATEGORIES_TAG, FOOTER_TAG, GLOBAL_TAG, HEADER_TAG, HOME_PAGE_TAG, MAIN_MENU_TAG } from "@/lib/cacheTags";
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
    homeCategoriesParent{ nodes{ ... on ProductCategory{ ${CATEGORY_FIELDS} } } }
  } } } }
}`;

// Only when the home ACF parent is empty: the parent from env (default 11959), one extra call
const FALLBACK_QUERY = `query($id:ID!){ productCategory(id:$id, idType:DATABASE_ID){ ${CATEGORY_FIELDS} } }`;

type Cats = { children?: { nodes: LayoutCategory[] } } | null;
type Res = {
  globalHeaderFooter?: { header?: LayoutHeader | null } | null;
  menus?: { nodes: { locations: string[]; menuItems: { nodes: LayoutMenuItem[] } }[] } | null;
  page?: { template?: { homePage?: LayoutHome & { homeCategoriesParent?: { nodes: Cats[] } | null } } } | null;
};

const EMPTY: Layout = { header: null, menus: [], categories: [], home: null };

async function readLayout(): Promise<Layout> {
  "use cache: remote";
  cacheTag(GLOBAL_TAG, HEADER_TAG, FOOTER_TAG, MAIN_MENU_TAG, CATEGORIES_TAG, HOME_PAGE_TAG);
  try {
    const data = await wpQuery<Res>(QUERY, undefined, "layout");
    let categories = data.page?.template?.homePage?.homeCategoriesParent?.nodes?.[0]?.children?.nodes ?? [];
    if (!categories.length) {
      const id = String(Number(process.env.HOME_CATEGORIES_PARENT_ID ?? 11959));
      categories = (await wpQuery<{ productCategory: Cats }>(FALLBACK_QUERY, { id }, "layout-categories")).productCategory?.children?.nodes ?? [];
    }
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
  } catch {
    cacheLife("failed");
    return EMPTY;
  }
}
export const getLayout = cache(readLayout); // one lookup per request

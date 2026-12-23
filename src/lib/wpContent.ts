// src/lib/wpContent.ts
// Home hero + content pages from WordPress (ACF via GraphQL). A failed read falls back to the static JSON copy.
import { cacheLife, cacheTag } from "next/cache";
import { CATEGORIES_TAG, HOME_PAGE_TAG, WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { acfImage, toPath, wpQuery } from "@/lib/wpGraphql";
import homeStatic from "@/data/home.json";
import pagesStatic from "@/data/pages.json";
import type { Hero, HomeCategory } from "@/types/home";

type Img = { node?: { sourceUrl?: string | null } | null } | null;

const HOME_QUERY = `{ page(id:"home", idType:URI){ template{ ... on Template_TLSHomepage{ homePage{
  heroTitle heroTagline heroButtons{title url} heroImage{node{sourceUrl}} heroSideTiles{url alt image{node{sourceUrl}}}
} } } } }`;

type HomeRes = { page: { template: { homePage?: {
  heroTitle?: string; heroTagline?: string; heroButtons?: { title: string; url: string }[]; heroImage?: Img;
  heroSideTiles?: { url: string; alt: string; image: Img }[];
} } } };

export async function getHomeHero(): Promise<Hero> {
  "use cache: remote";
  cacheTag(HOME_PAGE_TAG);
  try {
    const h = (await wpQuery<HomeRes>(HOME_QUERY)).page.template.homePage;
    if (!h?.heroImage) throw new Error("no hero");
    cacheLife("weeks");
    return {
      image: acfImage(h.heroImage),
      title: decode(h.heroTitle ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
      tagline: h.heroTagline ?? "",
      buttons: (h.heroButtons ?? []).map((b) => ({ title: b.title, href: toPath(b.url) })),
      tiles: (h.heroSideTiles ?? []).map((t) => ({ href: toPath(t.url), alt: t.alt, image: acfImage(t.image) })),
    };
  } catch {
    cacheLife("failed");
    return homeStatic.hero;
  }
}

export type WpPage = { title: string; html: string; heading?: string; image?: string };

const PAGE_QUERY = `query($uri:ID!){ page(id:$uri, idType:URI){ title content template{
  ... on Template_TLSAboutUs{ aboutPage{ aboutHeading aboutContent aboutImage{node{sourceUrl}} } }
  ... on Template_TLSPolicy{ policyPage{ policyContent } } } } }`;

type PageRes = { page: { title: string; content?: string; template: {
  aboutPage?: { aboutHeading?: string; aboutContent?: string; aboutImage?: Img };
  policyPage?: { policyContent?: string };
} } | null };

// About Us / Delivery / Privacy / Terms. ACF body when the template has one, else the editor content.
export async function getWpPage(slug: string): Promise<WpPage> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag(slug));
  const fallback = (pagesStatic as Record<string, WpPage>)[slug];
  try {
    const p = (await wpQuery<PageRes>(PAGE_QUERY, { uri: slug })).page;
    if (!p) throw new Error("page not found");
    const about = p.template.aboutPage;
    const html = about?.aboutContent || p.template.policyPage?.policyContent || p.content || "";
    if (!html) throw new Error("empty page");
    cacheLife("weeks");
    return { title: decode(p.title), html, heading: about?.aboutHeading, image: acfImage(about?.aboutImage) || fallback?.image };
  } catch {
    cacheLife("failed");
    return fallback;
  }
}

const CATS_QUERY = `query($parent:Int!){ productCategories(first:100, where:{parent:$parent, hideEmpty:false}){
  nodes{ name uri image{sourceUrl} categorySort{sortOrder} } } }`;

type CatsRes = { productCategories: { nodes: { name: string; uri: string; image?: { sourceUrl?: string } | null; categorySort?: { sortOrder?: number | null } | null }[] } };

// Same rule as the theme: only children that have sort_order, ordered by it then by name
export async function getHomeCategories(): Promise<HomeCategory[]> {
  "use cache: remote";
  cacheTag(HOME_PAGE_TAG, CATEGORIES_TAG);
  try {
    const parent = Number(process.env.HOME_CATEGORIES_PARENT_ID ?? 11959);
    const nodes = (await wpQuery<CatsRes>(CATS_QUERY, { parent })).productCategories.nodes;
    const rows = nodes
      .filter((n) => n.categorySort?.sortOrder != null)
      .sort((a, b) => a.categorySort!.sortOrder! - b.categorySort!.sortOrder! || a.name.localeCompare(b.name));
    if (!rows.length) throw new Error("no sorted categories");
    cacheLife("weeks");
    return rows.map((n) => ({ name: decode(n.name), href: n.uri, image: n.image?.sourceUrl || "/wp-content/uploads/woocommerce-placeholder.png" }));
  } catch {
    cacheLife("failed");
    return homeStatic.categories;
  }
}

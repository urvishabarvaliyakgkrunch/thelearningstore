// src/lib/wpContent.ts
// Content pages (About, Delivery, Privacy, Terms, School Secretary) from WordPress (ACF via GraphQL). A failed read returns an EMPTY value (no old copy)
// and is cached only for a minute ("failed"), so the next visit asks WP again.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { acfImage, wpQuery } from "@/lib/wpGraphql";
import { WpBusyError, lastGoodOr } from "@/lib/keepLastGood";

type Img = { node?: { sourceUrl?: string | null } | null } | null;

export type WpPage = { title: string; html: string; heading?: string; image?: string };

const PAGE_QUERY = `query($uri:ID!){ page(id:$uri, idType:URI){ title content template{
  ... on Template_TLSAboutUs{ aboutPage{ aboutHeading aboutContent aboutImage{node{sourceUrl}} } }
  ... on Template_TLSPolicy{ policyPage{ policyContent } } } } }`;

type PageRes = { page: { title: string; content?: string; template: {
  aboutPage?: { aboutHeading?: string; aboutContent?: string; aboutImage?: Img };
  policyPage?: { policyContent?: string };
} } | null };

// About Us / Delivery / Privacy / Terms. ACF body when the template has one, else the editor content.
async function readWpPage(slug: string): Promise<WpPage> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag(slug));
  try {
    const p = (await wpQuery<PageRes>(PAGE_QUERY, { uri: slug })).page;
    if (!p) throw new Error("page not found");
    const about = p.template.aboutPage;
    const html = about?.aboutContent || p.template.policyPage?.policyContent || p.content || "";
    if (!html) throw new Error("empty page");
    cacheLife("weeks");
    return { title: decode(p.title), html, heading: about?.aboutHeading, image: acfImage(about?.aboutImage) || undefined };
  } catch (err) {
    throw new WpBusyError(`page ${slug} (${(err as Error)?.message ?? err})`); // nothing cached: the last good copy stays
  }
}
const titleOf = (slug: string) => slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
// WP busy: the page render fails, so the last good copy stays (an empty body is never cached); at build the empty page
export const getWpPage = cache((slug: string) => lastGoodOr<WpPage>(readWpPage(slug), { title: titleOf(slug), html: "" }, `page ${slug}`));

// src/lib/wpContactPage.ts
// Contact page (WP: Pages > Contact Us) in ONE call: page title + ACF group block titles + icons. Tags wp-pages + wp-page-contact-us, weeks.
// Failed read: nothing cached, the page render fails and the last good copy stays (at build: empty titles, built-in SVG icons).
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { WP_PAGES_TAG, wpPageTag } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { acfImage, wpQuery } from "@/lib/wpGraphql";
import { WpBusyError, lastGoodOr } from "@/lib/keepLastGood";

export type ContactSettings = { title: string; addressTitle: string; addressIcon: string; phoneTitle: string; phoneIcon: string; formTitle: string };

const QUERY = `{ page(id:"contact-us", idType:URI){ title contactPage{
  storeAddressTitle storeAddressIcon{node{sourceUrl}} callUsTitle callUsIcon{node{sourceUrl}} leaveUsTitle } } }`;

type Img = { node?: { sourceUrl?: string | null } | null } | null;
type Res = { page: { title?: string | null; contactPage?: { storeAddressTitle?: string | null; storeAddressIcon?: Img; callUsTitle?: string | null; callUsIcon?: Img; leaveUsTitle?: string | null } | null } | null };

async function readContactSettings(): Promise<ContactSettings> {
  "use cache: remote";
  cacheTag(WP_PAGES_TAG, wpPageTag("contact-us"));
  try {
    const p = (await wpQuery<Res>(QUERY, undefined, "contact-page")).page;
    const c = p?.contactPage;
    if (!c || !p?.title) throw new Error("no contact fields");
    cacheLife("weeks");
    return {
      title: decode(p.title),
      addressTitle: decode(c.storeAddressTitle ?? ""),
      addressIcon: acfImage(c.storeAddressIcon),
      phoneTitle: decode(c.callUsTitle ?? ""),
      phoneIcon: acfImage(c.callUsIcon),
      formTitle: decode(c.leaveUsTitle ?? ""),
    };
  } catch (err) {
    throw new WpBusyError(`contact page (${(err as Error)?.message ?? err})`); // nothing cached: the last good copy stays
  }
}
const EMPTY: ContactSettings = { title: "", addressTitle: "", addressIcon: "", phoneTitle: "", phoneIcon: "", formTitle: "" };
export const getContactSettings = cache(() => lastGoodOr(readContactSettings(), EMPTY, "contact page")); // one lookup per request

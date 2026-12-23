// src/lib/wpGlobal.ts
// Header top bar + footer content from the ACF options page "Global Header Footer" (one GraphQL call).
// Link columns of the footer stay in data/footer.json until WP exposes the menu fields.
import { cacheLife, cacheTag } from "next/cache";
import { FOOTER_TAG, GLOBAL_TAG, HEADER_TAG } from "@/lib/cacheTags";
import { decode } from "@/lib/html";
import { acfImage, toPath, wpQuery } from "@/lib/wpGraphql";
import footerStatic from "@/data/footer.json";
import type { GlobalContent } from "@/types/global";

const QUERY = `{ globalHeaderFooter{ header{
  headerLogo{node{sourceUrl altText}}
  topBarPhone topBarPhoneText topBarLinks{title url}
  beforeFooterLogo{node{sourceUrl}} beforeFooterAddress beforeFooterPhone beforeFooterDeliveryText
  beforeFooterSocial{name url icon} beforeFooterPayments{name icon}
  footerNewsletterTitle footerNewsletterText footerCopyright
} } }`;

type Res = { globalHeaderFooter: { header: {
  headerLogo?: { node?: { sourceUrl?: string | null; altText?: string | null } | null } | null;
  topBarPhone?: string; topBarPhoneText?: string; topBarLinks?: { title: string; url: string }[];
  beforeFooterLogo?: { node?: { sourceUrl?: string | null } | null } | null;
  beforeFooterAddress?: string; beforeFooterPhone?: string; beforeFooterDeliveryText?: string;
  beforeFooterSocial?: { name: string; url: string; icon: string }[];
  beforeFooterPayments?: { name: string; icon: string }[];
  footerNewsletterTitle?: string; footerNewsletterText?: string; footerCopyright?: string;
} } };

const digits = (s: string) => s.replace(/[^0-9+]/g, "");
// WP stores icon markup HTML-escaped in some fields
const icon = (s?: string) => decode(s ?? "").trim();

const fallback: GlobalContent = {
  logo: { src: "/wp-content/uploads/2026/07/logo-1.png", alt: "The Learning Store" },
  topBar: { phoneText: "Office: 021-4346299", phoneHref: "tel:0214346299", links: [{ title: "School Account", href: "/my-account/" }, { title: "Login", href: "/my-account/" }] },
  footer: {
    logo: "/wp-content/uploads/2026/07/thelearningstore-logo.png",
    address: footerStatic.address,
    phone: footerStatic.phone,
    phoneHref: footerStatic.phoneHref,
    deliveryText: footerStatic.deliveryText,
    socials: [{ name: "Facebook", href: footerStatic.facebook, icon: "" }],
    payments: footerStatic.payments.map((p) => ({ name: p.name, icon: `<img src="/images/payments/${p.file}.svg" alt="${p.name}" height="24">` })),
    newsletterTitle: footerStatic.newsletterTitle,
    newsletterText: footerStatic.newsletterText,
    copyright: footerStatic.copyright,
  },
};

export async function getGlobal(): Promise<GlobalContent> {
  "use cache: remote";
  cacheTag(GLOBAL_TAG, HEADER_TAG, FOOTER_TAG);
  try {
    const h = (await wpQuery<Res>(QUERY)).globalHeaderFooter.header;
    cacheLife("weeks");
    const phone = (h.beforeFooterPhone ?? "").trim();
    return {
      logo: { src: acfImage(h.headerLogo) || fallback.logo.src, alt: h.headerLogo?.node?.altText || fallback.logo.alt },
      topBar: {
        phoneText: h.topBarPhoneText || fallback.topBar.phoneText,
        phoneHref: h.topBarPhone ? `tel:${digits(h.topBarPhone)}` : fallback.topBar.phoneHref,
        links: (h.topBarLinks ?? []).map((l) => ({ title: l.title, href: toPath(l.url) })),
      },
      footer: {
        logo: acfImage(h.beforeFooterLogo) || fallback.footer.logo,
        address: h.beforeFooterAddress ?? "",
        phone,
        phoneHref: `tel:${digits(phone)}`,
        deliveryText: h.beforeFooterDeliveryText ?? "",
        socials: (h.beforeFooterSocial ?? []).map((s) => ({ name: s.name, href: s.url, icon: icon(s.icon) })),
        payments: (h.beforeFooterPayments ?? []).map((p) => ({ name: p.name, icon: icon(p.icon) })),
        newsletterTitle: h.footerNewsletterTitle ?? "",
        newsletterText: h.footerNewsletterText ?? "",
        copyright: h.footerCopyright ?? "",
      },
    };
  } catch {
    cacheLife("failed");
    return fallback;
  }
}

// src/lib/wpGlobal.ts
// Header top bar + footer content (ACF options page "Global Header Footer"), mapped from the ONE layout call (wpLayout.ts).
import { decode } from "@/lib/html";
import { acfImage, toPath } from "@/lib/wpGraphql";
import { getLayout } from "@/lib/wpLayout";
import type { GlobalContent } from "@/types/global";

const digits = (s: string) => s.replace(/[^0-9+]/g, "");
// WP stores icon markup HTML-escaped in some fields
const icon = (s?: string) => decode(s ?? "").trim();

// WP did not answer: empty values (no old copy). Layout parts hide what is empty.
const fallback: GlobalContent = {
  logo: { src: "", alt: "The Learning Store" },
  topBar: { phoneText: "", phoneHref: "", links: [] },
  footer: { logo: "", address: "", phone: "", phoneHref: "", deliveryText: "", socials: [], payments: [], newsletterTitle: "", newsletterText: "", copyright: "" },
};

export async function getGlobal(): Promise<GlobalContent> {
  const h = (await getLayout()).header;
  if (!h) return fallback;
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
}

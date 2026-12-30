// src/components/product/SummaryTabs.tsx
"use client";

import NavLink from "@/components/layout/NavLink";
import { optimizeHtmlImages } from "@/lib/htmlImages";
import { useEffect, useState } from "react";
import type { Reviews } from "@/lib/wpReviews";
import type { ProductAttribute } from "@/types/shop";
import { ATTR_LINK, ATTR_P, ATTR_TABLE, ATTR_TD, ATTR_TH, REVIEWS_BOX, TAB_TITLE, TABS, TABS_NAV, TABS_PANELS, tabBtn, tabPanel } from "./productTabsStyles";
import ReviewForm from "./ReviewForm";

type Props = { description: string; attributes: ProductAttribute[]; reviews: Reviews; productId: number; productName: string };
type Tab = "description" | "additional" | "reviews";

// Pages that exist here: brands and colours (ATTR_ROUTES in lib/wpAttrTerms.ts has the same colour address)
const termHref = (taxonomy: string, slug: string) => (!slug ? null : taxonomy === "pa_brand" ? `/brand/${slug}/` : taxonomy === "pa_color" ? `/color/${slug}/` : null);

// "Description" / "Additional information" / "Reviews" tabs at the top of the product summary.
// Additional information = the product's visible attributes (Color, Brand ...), like the WP product page; no attributes = no tab.
export default function SummaryTabs({ description, attributes, reviews, productId, productName }: Props) {
  const [tab, setTab] = useState<Tab>("description");
  useEffect(() => {
    const open = () => setTab("reviews");
    window.addEventListener("kg-open-reviews", open);
    return () => window.removeEventListener("kg-open-reviews", open);
  }, []);
  const tabs: Tab[] = attributes.length ? ["description", "additional", "reviews"] : ["description", "reviews"];
  const label = (t: Tab) => (t === "description" ? "Description" : t === "additional" ? "Additional information" : `Reviews (${reviews.count})`);
  return (
    <div className={`kg-sp-summary-tabs ${TABS}`}>
      <div className={`kg-sp-summary-tabs__nav ${TABS_NAV}`} role="tablist" aria-label="Product summary tabs">
        {tabs.map((t) => (
          <button key={t} type="button" className={`kg-sp-summary-tabs__btn${tab === t ? " is-active" : ""} ${tabBtn(tab === t)}`} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {label(t)}
          </button>
        ))}
      </div>
      <div className={`kg-sp-summary-tabs__panels ${TABS_PANELS}`}>
        <div className={`kg-sp-summary-tabs__panel${tab === "description" ? " is-active" : ""} ${tabPanel(tab === "description")}`} role="tabpanel" hidden={tab !== "description"}>
          <div className="woocommerce-Tabs-panel woocommerce-Tabs-panel--description">
            <h2 className={TAB_TITLE}>Description</h2>
            {/* Trusted HTML from our own WordPress editor */}
            <div dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(description) }} />
          </div>
        </div>
        {attributes.length > 0 && (
          <div className={`kg-sp-summary-tabs__panel${tab === "additional" ? " is-active" : ""} ${tabPanel(tab === "additional")}`} role="tabpanel" hidden={tab !== "additional"}>
            <h2 className={TAB_TITLE}>Additional information</h2>
            <table className={`woocommerce-product-attributes shop_attributes ${ATTR_TABLE}`} aria-label="Product Details">
              <tbody>
                {attributes.map((a) => (
                  <tr key={a.taxonomy || a.name} className={`woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_${a.taxonomy}`}>
                    <th className={`woocommerce-product-attributes-item__label ${ATTR_TH}`} scope="row">{a.name}</th>
                    <td className={`woocommerce-product-attributes-item__value ${ATTR_TD}`}>
                      <p className={ATTR_P}>
                        {a.terms.map((t, i) => (
                          <span key={t.slug || t.name}>
                            {i > 0 && ", "}
                            {/* same links as WP: brand -> /brand/<slug>/, colour -> /color/<slug>/; an attribute without a page is plain text */}
                            {termHref(a.taxonomy, t.slug) ? <NavLink className={ATTR_LINK} href={termHref(a.taxonomy, t.slug)!}>{t.name}</NavLink> : t.name}
                          </span>
                        ))}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className={`kg-sp-summary-tabs__panel${tab === "reviews" ? " is-active" : ""} ${tabPanel(tab === "reviews")}`} role="tabpanel" hidden={tab !== "reviews"}>
          <div id="reviews" className={`woocommerce-Reviews ${REVIEWS_BOX}`}>
            <div id="comments">
              <h2 className={`woocommerce-Reviews-title ${TAB_TITLE}`}>{reviews.count ? `${reviews.count} review${reviews.count > 1 ? "s" : ""} for ${productName}` : "Reviews"}</h2>
              {reviews.count === 0 ? (
                <p className="woocommerce-noreviews">There are no reviews yet.</p>
              ) : (
                <ol className="commentlist">
                  {reviews.items.map((r) => (
                    <li key={r.id} className="review">
                      <div className="comment_container">
                        <span className="avatar kg-review-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="#b9b9b9" d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5z" /></svg></span>
                        <div className="comment-text">
                          {r.rating > 0 && <div className="star-rating" role="img" aria-label={`Rated ${r.rating} out of 5`}><span style={{ width: `${r.rating * 20}%` }}>Rated {r.rating} out of 5</span></div>}
                          <p className="meta"><strong className="woocommerce-review__author">{r.author}</strong> <span className="woocommerce-review__dash">&ndash;</span> <time className="woocommerce-review__published-date">{r.date}</time></p>
                          <div className="description"><p>{r.content}</p></div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <ReviewForm productId={productId} productName={productName} hasReviews={reviews.count > 0} />
            <div className="clear" />
          </div>
        </div>
      </div>
    </div>
  );
}

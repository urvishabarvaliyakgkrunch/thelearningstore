// src/components/product/SummaryTabs.tsx
"use client";

import { useState } from "react";

type Props = { description: string; reviewCount: number; productName: string };

// "Description" / "Reviews" tabs at the top of the product summary
export default function SummaryTabs({ description, reviewCount, productName }: Props) {
  const [tab, setTab] = useState<"description" | "reviews">("description");
  return (
    <div className="kg-sp-summary-tabs">
      <div className="kg-sp-summary-tabs__nav" role="tablist" aria-label="Product summary tabs">
        {(["description", "reviews"] as const).map((t) => (
          <button key={t} type="button" className={`kg-sp-summary-tabs__btn${tab === t ? " is-active" : ""}`} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {t === "description" ? "Description" : `Reviews (${reviewCount})`}
          </button>
        ))}
      </div>
      <div className="kg-sp-summary-tabs__panels">
        <div className={`kg-sp-summary-tabs__panel${tab === "description" ? " is-active" : ""}`} role="tabpanel" hidden={tab !== "description"}>
          <div className="woocommerce-Tabs-panel woocommerce-Tabs-panel--description">
            <h2>Description</h2>
            {/* Trusted HTML from our own WordPress editor */}
            <div dangerouslySetInnerHTML={{ __html: description }} />
          </div>
        </div>
        <div className={`kg-sp-summary-tabs__panel${tab === "reviews" ? " is-active" : ""}`} role="tabpanel" hidden={tab !== "reviews"}>
          <div id="reviews" className="woocommerce-Reviews">
            <div id="comments">
              <h2 className="woocommerce-Reviews-title">Reviews</h2>
              <p className="woocommerce-noreviews">There are no reviews yet.</p>
            </div>
            <div id="review_form_wrapper">
              <div id="review_form">
                <div id="respond" className="comment-respond">
                  <span id="reply-title" className="comment-reply-title" role="heading" aria-level={3}>Be the first to review “{productName}”</span>
                  <form className="comment-form" onSubmit={(e) => e.preventDefault()}>
                    <p className="comment-form-comment"><label htmlFor="comment">Your review&nbsp;<span className="required">*</span></label><textarea id="comment" name="comment" cols={45} rows={8} required /></p>
                    <p className="comment-form-author"><label htmlFor="author">Name&nbsp;<span className="required">*</span></label><input id="author" name="author" type="text" size={30} required /></p>
                    <p className="comment-form-email"><label htmlFor="email">Email&nbsp;<span className="required">*</span></label><input id="email" name="email" type="email" size={30} required /></p>
                    <p className="form-submit"><input name="submit" type="submit" id="submit" className="submit" value="Submit" /></p>
                  </form>
                </div>
              </div>
            </div>
            <div className="clear" />
          </div>
        </div>
      </div>
    </div>
  );
}

// src/components/product/ReviewLink.tsx
"use client";

import { R_LINK } from "./productStyles";

// "Write a review" / "N reviews" link: opens the Reviews tab (SummaryTabs listens) and scrolls to it
export default function ReviewLink({ count }: { count: number }) {
  return (
    <a
      className={`woocommerce-review-link ${R_LINK}`}
      href="#reviews"
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event("kg-open-reviews"));
        setTimeout(() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
      }}
    >
      {count ? `${count} review${count > 1 ? "s" : ""}` : "Write a review"}
    </a>
  );
}

"use client";
// src/components/layout/SkelLink.tsx
// Drop-in for next/link (same props): on a click the skeleton of the next page shows at once (NavGate).
// Links to LISTING pages (category / brand / colour / tag / shop, each = a cold WP shop-view call of ~1 s) prefetch only on hover /
// focus / finger down: with default prefetch every category link in the sidebar, slider and menu prefetched at once, 8+ cold pages hit
// WordPress together (22-55 s each, one 500). Other links (product cards, pages) keep the default prefetch.
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { skeletonFor, skeletonOnClick } from "./navPending";

export default function SkelLink({ onClick, onMouseEnter, onFocus, onTouchStart, prefetch, ...rest }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  const href = typeof rest.href === "string" ? rest.href : rest.href.pathname ?? "";
  const kind = skeletonFor(href);
  const listing = kind === "shop" || kind === "shop-nosidebar";
  return (
    <Link
      {...rest}
      prefetch={listing && prefetch === undefined ? (intent ? "auto" : false) : prefetch}
      onMouseEnter={(e) => { if (listing) setIntent(true); onMouseEnter?.(e); }}
      onFocus={(e) => { if (listing) setIntent(true); onFocus?.(e); }}
      onTouchStart={(e) => { if (listing) setIntent(true); onTouchStart?.(e); }}
      onClick={(e) => { onClick?.(e); skeletonOnClick(e, rest.href, rest.target); }}
    />
  );
}

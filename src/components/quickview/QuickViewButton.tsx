// src/components/quickview/QuickViewButton.tsx
"use client";

import type { ReactNode } from "react";
import { openQuickView } from "@/store/quickViewStore";
import type { QuickViewData } from "@/types/shop";

type Props = { data: QuickViewData; className: string; children?: ReactNode; tooltip?: boolean };

// default icon: drawn here, so a page of 50 cards does not carry the same SVG path 50 times
const Mag = () => (
  <span className="icon">
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M18.031 16.6168L22.3137 20.8995L20.8995 22.3137L16.6168 18.031C15.0769 19.263 13.124 20 11 20C6.032 20 2 15.968 2 11C2 6.032 6.032 2 11 2C15.968 2 20 6.032 20 11C20 13.124 19.263 15.0769 18.031 16.6168ZM16.0247 15.8748C17.2475 14.6146 18 12.8956 18 11C18 7.1325 14.8675 4 11 4C7.1325 4 4 7.1325 4 11C4 14.8675 7.1325 18 11 18C12.8956 18 14.6146 17.2475 15.8748 16.0247L16.0247 15.8748Z" />
    </svg>
  </span>
);

// The magnifier button on a product card
export default function QuickViewButton({ data, className, children, tooltip }: Props) {
  return (
    <button type="button" className={className} data-tooltip={tooltip ? "Quick view" : undefined} aria-label="Quick view" onClick={() => openQuickView(data)}>
      {children ?? <Mag />}
    </button>
  );
}

// src/components/shop/ShopResults.tsx
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { endFilter, useFiltering } from "@/components/layout/navPending";
import ShopToolbar from "./ShopToolbar";
import { shopMain } from "./shopStyles";

const KEY = "kg_shop_view";

// Holds the grid/list state: the class goes on the main column, as in the WP theme
export default function ShopResults({ sig, slider, children, sidebar = true, hideToolbar = false }: { sig: string; slider: ReactNode; children: ReactNode; sidebar?: boolean; hideToolbar?: boolean }) {
  // Saved choice is read once on the client; server render starts with grid
  const [view, setView] = useState<"grid" | "list">(() => (typeof window !== "undefined" && localStorage.getItem(KEY) === "list" ? "list" : "grid"));

  // the new result arrived (the server sent a view with another address / filters: sig): the veil goes
  const filtering = useFiltering();
  useEffect(() => { endFilter(); }, [sig]);

  const change = (v: "grid" | "list") => {
    setView(v);
    localStorage.setItem(KEY, v);
  };

  return (
    <div suppressHydrationWarning className={`${shopMain(sidebar)} woof_redraw_zone kg-shop-view--${view}${filtering ? " kg-shop-filtering" : ""}`} aria-busy={filtering}>
      {slider}
      {!hideToolbar && <ShopToolbar view={view} onView={change} />}
      {filtering && (
        <div className="kg-shop-filter-loading" role="status">
          <span className="kg-shop-infinite__spinner" aria-hidden="true" />
          Loading products...
        </div>
      )}
      {children}
    </div>
  );
}

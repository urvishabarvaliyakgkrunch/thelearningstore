// src/components/shop/ShopResults.tsx
"use client";

import { useState, type ReactNode } from "react";
import ShopToolbar from "./ShopToolbar";
import { shopMain } from "./shopStyles";

const KEY = "kg_shop_view";

// Holds the grid/list state: the class goes on the main column, as in the WP theme
export default function ShopResults({ slider, children, sidebar = true, hideToolbar = false }: { slider: ReactNode; children: ReactNode; sidebar?: boolean; hideToolbar?: boolean }) {
  // Saved choice is read once on the client; server render starts with grid
  const [view, setView] = useState<"grid" | "list">(() => (typeof window !== "undefined" && localStorage.getItem(KEY) === "list" ? "list" : "grid"));

  const change = (v: "grid" | "list") => {
    setView(v);
    localStorage.setItem(KEY, v);
  };

  return (
    <div suppressHydrationWarning className={`${shopMain(sidebar)} woof_redraw_zone kg-shop-view--${view}`}>
      {slider}
      {!hideToolbar && <ShopToolbar view={view} onView={change} />}
      {children}
    </div>
  );
}

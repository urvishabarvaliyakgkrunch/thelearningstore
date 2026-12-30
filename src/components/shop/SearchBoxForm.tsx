// src/components/shop/SearchBoxForm.tsx
"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { startNav } from "@/components/layout/navPending";
import { showSearchTerm } from "@/lib/searchTermStore";

// The search form ON the results page = the WP theme's box (?post_type=product&s=): title-only search, no type_aws.
// Like the theme's JS, "All Categories" adds no empty product_cat= to the address. A client navigation (no full reload);
// without JS the plain GET form still works.
export default function SearchBoxForm({ term, children }: { term: string; children: ReactNode }) {
  const router = useRouter();
  // tell the header box which word this results page shows (WP shows it there too)
  useEffect(() => {
    showSearchTerm(term);
    return () => showSearchTerm("");
  }, [term]);
  return (
    <form
      className="kg-search-product-form"
      method="get"
      action="/search/"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const s = String(data.get("s") ?? "").trim();
        if (!s) return;
        const q = new URLSearchParams({ s });
        const cat = String(data.get("product_cat") ?? "");
        if (cat) q.set("product_cat", cat);
        startNav("shop");
        window.scrollTo(0, 0);
        router.push(`/search/?${q}`);
      }}
    >
      {children}
    </form>
  );
}

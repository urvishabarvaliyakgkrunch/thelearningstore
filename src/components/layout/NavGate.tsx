"use client";
// src/components/layout/NavGate.tsx
// Wraps the page (between header and footer). After a click on a NavLink the old page is hidden and the skeleton of the next page
// shows at once; it goes away when the address changes (page ready, or Next's own loading.tsx took over). `display: contents`
// keeps the layout of the page exactly as without this wrapper. 30 s safety: never stays stuck.
// usePathname() lives in its own small component inside <Suspense>: read in NavGate itself it would block the prerender of every page.
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import HomeSkeleton from "@/components/skeletons/HomeSkeleton";
import ProductSkeleton from "@/components/product/ProductSkeleton";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import { endNav, usePendingKind } from "./navPending";

function PathWatcher() {
  const pathname = usePathname();
  useEffect(() => { endNav(); }, [pathname]);
  return null;
}

export default function NavGate({ children }: { children: ReactNode }) {
  const kind = usePendingKind();
  useEffect(() => {
    if (!kind) return;
    const t = setTimeout(endNav, 30_000);
    return () => clearTimeout(t);
  }, [kind]);
  return (
    <>
      <Suspense fallback={null}><PathWatcher /></Suspense>
      <div style={{ display: kind ? "none" : "contents" }}>{children}</div>
      {kind === "product" ? <ProductSkeleton /> : kind === "home" ? <HomeSkeleton /> : kind ? <ShopSkeleton sidebar={kind === "shop"} /> : null}
    </>
  );
}

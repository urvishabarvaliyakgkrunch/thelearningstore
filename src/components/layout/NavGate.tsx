"use client";
// src/components/layout/NavGate.tsx
// Wraps the page (between header and footer). After a click on a NavLink the old page is hidden and the skeleton of the next page
// shows at once; it goes away when the address changes (page ready, or Next's own loading.tsx took over). `display: contents`
// keeps the layout of the page exactly as without this wrapper. 30 s safety: never stays stuck.
// Every other internal link click and back / forward only NOTE the page type (noteNav): the root loading.tsx then shows the right
// skeleton instead of the home one.
// usePathname() lives in its own small component inside <Suspense>: read in NavGate itself it would block the prerender of every page.
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import RouteSkeleton from "@/components/skeletons/RouteSkeleton";
import { endNav, noteNav, skeletonFor, usePendingKind } from "./navPending";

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
  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const href = a?.getAttribute("href") ?? "";
      if (href.startsWith("/") && !href.startsWith("//")) noteNav(skeletonFor(href));
    };
    const onPop = () => noteNav(skeletonFor(window.location.pathname));
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);
  return (
    <>
      <Suspense fallback={null}><PathWatcher /></Suspense>
      <div style={{ display: kind ? "none" : "contents" }}>{children}</div>
      {kind && <RouteSkeleton kind={kind} />}
    </>
  );
}

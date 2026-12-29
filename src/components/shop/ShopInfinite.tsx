// src/components/shop/ShopInfinite.tsx
"use client";
// Infinite scroll like the WP theme (kg-custom.js): when the sentinel under the grid comes within 400px of the
// screen, the next page is added to the same grid and the page numbers move on. Page links stay for no-JS / crawlers.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { loadMoreProducts } from "@/app/actions/shop";
import type { ShopInput } from "./ShopView";
import { CARD_LIST } from "./loopCardStyles";
import ShopPagination from "./ShopPagination";

// Pages already loaded (or loading) in this visit: coming back to a category (or scrolling again) shows them without a server call
const pageCache = new Map<string, Promise<ReactNode | null>>();

// One shared promise per page: the scroll and the "one page ahead" prefetch never ask the server twice
function fetchPage(input: ShopInput, page: number) {
  const key = JSON.stringify({ ...input, page });
  let p = pageCache.get(key);
  if (!p) {
    p = loadMoreProducts({ ...input, page }).then(
      (n) => (n ? n : (pageCache.delete(key), null)),
      (e) => (pageCache.delete(key), Promise.reject(e)),
    );
    pageCache.set(key, p);
  }
  return p;
}

type Props = { input: ShopInput; base: string; query: string; totalPages: number; children: ReactNode };

export default function ShopInfinite({ input, base, query, totalPages, children }: Props) {
  const [more, setMore] = useState<ReactNode[]>([]);
  const [page, setPage] = useState(input.page);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const end = failed || page >= totalPages;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || end) return;
    let stop = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setLoading(true);
        const next = page + 1;
        fetchPage(input, next)
          .then((node) => {
            if (stop) return;
            if (node) {
              // start the page after this one now, so the next scroll finds it ready
              if (next < totalPages) fetchPage(input, next + 1).catch(() => {});
              setMore((m) => [...m, <ShopPageChunk key={next}>{node}</ShopPageChunk>]);
              setPage(next);
            } else setFailed(true);
          })
          .catch(() => !stop && setFailed(true))
          .finally(() => !stop && setLoading(false));
      },
      { rootMargin: "1200px 0px", threshold: 0 },
    );
    io.observe(el);
    return () => {
      stop = true;
      io.disconnect();
    };
  }, [page, end, input, totalPages]);

  return (
    <>
      <ul className={`products columns-3 ${CARD_LIST}`}>
        {children}
        {more}
      </ul>
      <ShopPagination base={base} page={page} totalPages={totalPages} query={query} />
      {/* overflow-anchor: none = the browser must not use these as its scroll anchor: when the grid is short (e.g. right after a filter) they are the
          first thing on screen, and every page added above them made the browser scroll down with them = the next page loaded again, endlessly */}
      <div className="kg-shop-infinite" hidden={!loading && !end} style={{ overflowAnchor: "none" }}>
        {!end && <span className="kg-shop-infinite__spinner" aria-hidden="true" />}
        <span className="kg-shop-infinite__text">{end ? "You have reached the end of the list." : "Loading more products..."}</span>
      </div>
      <div ref={sentinel} className="kg-shop-infinite-sentinel" aria-hidden="true" style={{ overflowAnchor: "none" }} />
    </>
  );
}

// a fragment, so the cards stay direct children of the <ul>
function ShopPageChunk({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

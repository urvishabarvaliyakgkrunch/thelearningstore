// src/hooks/useList.ts
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ListStore } from "@/store/listStore";
import type { ListProduct } from "@/types/lists";

export const useList = (store: ListStore) => useSyncExternalStore(store.subscribe, store.get, store.getServer);

const known = new Map<number, ListProduct>();

// Product details for a list of ids (one request for the ids not seen yet)
export function useListProducts(ids: number[]) {
  const [, bump] = useState(0);
  const [loading, setLoading] = useState(false);
  const key = ids.join(",");

  useEffect(() => {
    const missing = ids.filter((id) => !known.has(id));
    if (missing.length === 0) return;
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the request below
    setLoading(true);
    fetch(`/api/products/?ids=${missing.join(",")}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: ListProduct[]) => {
        rows.forEach((p) => known.set(p.id, p));
        if (live) bump((n) => n + 1);
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key is the stable form of ids
  }, [key]);

  const products = ids.flatMap((id) => (known.has(id) ? [known.get(id)!] : []));
  return { products, loading: loading || products.length < ids.length };
}

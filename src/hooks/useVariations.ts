// src/hooks/useVariations.ts
"use client";

import { useEffect, useState } from "react";
import type { VariationRow } from "@/types/shop";

const known = new Map<number, VariationRow[]>();
const done = new Set<number>(); // asked once (answered or failed): the quick view stops its loader either way
const failed = new Set<number>(); // no answer: asked again the next time the quick view opens

// Choices of a variable product for the quick view (one cached request per product). loaded: the request has ended.
export function useVariations(id: number, enabled: boolean) {
  const [, bump] = useState(0);
  useEffect(() => {
    if (!enabled || (done.has(id) && !failed.has(id))) return;
    let live = true;
    fetch(`/api/variations/?id=${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`variations ${r.status}`))))
      .then((rows: VariationRow[]) => {
        failed.delete(id);
        if (rows.length) known.set(id, rows);
      })
      .catch(() => failed.add(id))
      .finally(() => {
        done.add(id);
        if (live) bump((n) => n + 1);
      });
    return () => {
      live = false;
    };
  }, [id, enabled]);
  return { rows: known.get(id) ?? null, loaded: !enabled || done.has(id) };
}

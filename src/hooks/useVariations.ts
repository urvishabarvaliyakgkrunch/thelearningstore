// src/hooks/useVariations.ts
"use client";

import { useEffect, useState } from "react";
import type { VariationRow } from "@/types/shop";

const known = new Map<number, VariationRow[]>();

// Choices of a variable product for the quick view (one cached request per product)
export function useVariations(id: number, enabled: boolean) {
  const [, bump] = useState(0);
  useEffect(() => {
    if (!enabled || known.has(id)) return;
    let live = true;
    fetch(`/api/variations/?id=${id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: VariationRow[]) => {
        if (rows.length) known.set(id, rows);
        if (live) bump((n) => n + 1);
      });
    return () => {
      live = false;
    };
  }, [id, enabled]);
  return { rows: known.get(id) ?? null };
}

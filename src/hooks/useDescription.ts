"use client";

import { useEffect, useState } from "react";

const known = new Map<number, string>();
const asking = new Map<number, Promise<void>>(); // one request per product, also when two effects ask at once

// Long description of a product for the quick view (one cached request per product). null = not loaded (yet).
// The product lists come without it (desc=0, lighter for WP and a smaller page), so it is asked when the quick view opens.
export function useDescription(id: number, slug = "") {
  const [, bump] = useState(0);
  useEffect(() => {
    if (known.has(id)) return;
    let live = true;
    let ask = asking.get(id);
    if (!ask) {
      ask = fetch(`/api/product-description/?id=${id}&slug=${encodeURIComponent(slug)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { description?: string } | null) => {
          if (typeof d?.description === "string") known.set(id, d.description);
        })
        .catch(() => {})
        .finally(() => asking.delete(id));
      asking.set(id, ask);
    }
    ask.then(() => {
      if (live) bump((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [id, slug]);
  return known.get(id) ?? null;
}

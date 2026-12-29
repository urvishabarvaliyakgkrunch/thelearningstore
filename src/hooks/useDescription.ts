"use client";

import { useEffect, useState } from "react";

const known = new Map<number, string>();
const done = new Set<number>(); // asked once (answered or failed): the quick view stops its loader either way
const asking = new Map<number, Promise<void>>(); // one request per product, also when two effects ask at once

function ask(id: number, slug: string) {
  let p = asking.get(id);
  if (!p) {
    p = fetch(`/api/product-description/?id=${id}&slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { description?: string } | null) => {
        if (typeof d?.description === "string") known.set(id, d.description);
      })
      .catch(() => {})
      .finally(() => {
        done.add(id);
        asking.delete(id);
      });
    asking.set(id, p);
  }
  return p;
}

// Long description of a product for the quick view (one cached request per product, kept for the whole visit).
// The product lists come without it (desc=0, lighter for WP and a smaller page), so it is asked when the quick view opens.
// description: null = none / not loaded; loaded: the request has ended (a failed one too).
export function useDescriptionState(id: number, slug = "") {
  const [, bump] = useState(0);
  useEffect(() => {
    if (done.has(id)) return;
    let live = true;
    ask(id, slug).then(() => {
      if (live) bump((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [id, slug]);
  return { description: known.get(id) ?? null, loaded: done.has(id) };
}

export function useDescription(id: number, slug = "") {
  return useDescriptionState(id, slug).description;
}

// src/lib/suggestClient.ts
// Browser side of /api/search-suggest/: one answer cache for the whole visit, shared by the header search and the
// compare search popup, so a word is asked from WP only once.
export type Hit = { id: number; name: string; path: string; image: string | null; price: number; regularPrice: number; onSale: boolean; inStock: boolean; canAdd: boolean };
export type Answer = { items: Hit[]; total: number };

export const suggestCache = new Map<string, Answer>();

// Cached answer, else ask the server (failed answers are not cached). Throws only on abort.
export async function fetchSuggest(clean: string, signal: AbortSignal): Promise<Answer> {
  const key = clean.toLowerCase();
  const hit = suggestCache.get(key);
  if (hit) return hit;
  const res = await fetch(`/api/search-suggest/?s=${encodeURIComponent(clean)}`, { signal });
  const data: Answer = res.ok ? ((await res.json()) as Answer) : { items: [], total: 0 };
  if (res.ok) suggestCache.set(key, data);
  return data;
}

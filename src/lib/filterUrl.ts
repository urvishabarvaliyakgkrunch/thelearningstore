// src/lib/filterUrl.ts
// Sidebar filter links: ?brand=a,b and ?subcat=x,y are comma lists in the URL. Links (no JS state) so every
// filter combination is a normal cacheable page. The page number is in the path, so a new base resets it to 1.
export const listParam = (v: string | string[] | undefined): string[] => {
  const raw = Array.isArray(v) ? v.join(",") : v ?? "";
  return [...new Set(raw.split(",").map((x) => x.trim()).filter(Boolean))];
};

// Same list in a fixed order (a,b = b,a): the shop data cache key must not depend on the order the filters were clicked
export const sortedList = (v: string | string[] | undefined): string => listParam(v).sort().join(",");

// Same page with `value` added to / removed from the list `key`
export function toggleHref(base: string, query: URLSearchParams, key: string, value: string): string {
  const q = new URLSearchParams(query);
  const now = listParam(q.get(key) ?? undefined);
  const next = now.includes(value) ? now.filter((x) => x !== value) : [...now, value];
  if (next.length) q.set(key, next.join(","));
  else q.delete(key);
  const s = q.toString();
  return `${base}${s ? `?${s}` : ""}`;
}

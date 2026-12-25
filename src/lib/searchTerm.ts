// src/lib/searchTerm.ts
// One clean search word per cache entry: trimmed, single spaces, lower case, max 60 chars (stops endless cache keys)
export const cleanSearch = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v ?? "").replace(/\s+/g, " ").trim().toLowerCase().slice(0, 60);

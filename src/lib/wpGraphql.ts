// src/lib/wpGraphql.ts
// Tiny WPGraphQL client. Throws on failure; callers (cached lib functions) catch and fall back.
// Goes through wpFetch (parallel cap, 429/5xx retry) and must finish within 40 s: a "use cache" fill gets 50 s.
import { wpFetch } from "@/lib/wpFetch";

const ENDPOINT = `${process.env.WP_URL ?? ""}/graphql`;

// Dev log name = the first field of the query, e.g. "graphql:globalHeaderFooter"
const nameOf = (query: string) => `graphql:${/\{\s*(?:\w+\s*:\s*)?(\w+)/.exec(query)?.[1] ?? "query"}`;

export async function wpQuery<T>(query: string, variables?: Record<string, unknown>, label?: string): Promise<T> {
  const res = await wpFetch(ENDPOINT, {
    label: label ? `graphql:${label}` : nameOf(query),
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    deadlineMs: 40_000,
    timeoutMs: 20_000,
  });
  if (!res.ok) throw new Error(`GraphQL ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (!json.data) throw new Error(json.errors?.[0]?.message ?? "GraphQL empty");
  return json.data;
}

// ACF image field -> URL string (empty when not set)
export const acfImage = (edge?: { node?: { sourceUrl?: string | null } | null } | null) => edge?.node?.sourceUrl ?? "";

// Absolute WP link -> internal path (menus, buttons and tiles must stay on this site)
export const toPath = (url: string) => {
  try {
    const u = new URL(url);
    return u.pathname + u.search;
  } catch {
    return url;
  }
};

// src/lib/wpReviews.ts
// Approved product reviews: types + mapper. Read in the same WooGraphQL call as related products (wpRelated.ts).
// A new review is moderated in WP, so it shows after approval + cache refresh (tag product-<slug> / reviews).
import { decode } from "@/lib/html";

export type Review = { id: number; author: string; date: string; rating: number; content: string };
export type Reviews = { average: number; count: number; items: Review[] };
export type RawReviews = { averageRating: number | null; edges: { rating: number | null; node: { databaseId: number; content: string | null; date: string; author?: { node?: { name?: string | null } | null } | null } }[] };

export const EMPTY_REVIEWS: Reviews = { average: 0, count: 0, items: [] };

const day = (iso: string) => {
  const d = new Date(iso.length === 19 ? `${iso}Z` : iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export function toReviews(r: RawReviews): Reviews {
  const items = r.edges.map((e) => ({
    id: e.node.databaseId,
    author: e.node.author?.node?.name ?? "",
    date: day(e.node.date),
    rating: Math.max(0, Math.min(5, Math.round(e.rating ?? 0))),
    content: decode(e.node.content ?? "").replace(/<[^>]*>/g, "").trim(),
  }));
  return { average: Number(r.averageRating ?? 0), count: items.length, items };
}

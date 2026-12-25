// src/lib/wpRelated.ts
// ONE WooGraphQL call per product page: related + upsell ids (same rules as the WP theme) and the approved reviews.
// Tags: products, product-<slug> (the WP cache-sync hook clears it on a review approval), reviews.
import { cacheLife, cacheTag } from "next/cache";
import { PRODUCTS_TAG, REVIEWS_TAG, productTag } from "@/lib/cacheTags";
import { wpQuery } from "@/lib/wpGraphql";
import { EMPTY_REVIEWS, toReviews, type RawReviews, type Reviews } from "@/lib/wpReviews";

const IDS = "related(first:10){nodes{databaseId}} upsell(first:10){nodes{databaseId}}";
const QUERY = `query($slug:ID!){ product(id:$slug, idType:SLUG){
  ... on SimpleProduct{${IDS}} ... on VariableProduct{${IDS}}
  reviews(first:50){ averageRating edges{ rating node{ databaseId content date author{ node{ name } } } } }
} }`;

type Ids = { nodes: { databaseId: number }[] } | null;
type Res = { product: { related?: Ids; upsell?: Ids; reviews?: RawReviews | null } | null };
export type ProductExtras = { related: number[]; upsell: number[]; reviews: Reviews };

export async function getProductExtras(slug: string): Promise<ProductExtras> {
  "use cache: remote";
  cacheTag(PRODUCTS_TAG, productTag(slug), REVIEWS_TAG);
  try {
    const p = (await wpQuery<Res>(QUERY, { slug }, "product-extras")).product;
    cacheLife("hours");
    const ids = (x?: Ids) => (x?.nodes ?? []).map((n) => n.databaseId);
    return { related: ids(p?.related), upsell: ids(p?.upsell), reviews: p?.reviews ? toReviews(p.reviews) : EMPTY_REVIEWS };
  } catch {
    cacheLife("failed");
    return { related: [], upsell: [], reviews: EMPTY_REVIEWS };
  }
}

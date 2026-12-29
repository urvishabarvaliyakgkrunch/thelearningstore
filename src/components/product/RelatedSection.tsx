// src/components/product/RelatedSection.tsx
// Related Products / People Also Bought: the SECOND WP call, started by ProductPage as soon as the first one
// says the product exists. Inside <Suspense>, so the first screen is not held back by it.
// WP shows 10 RANDOM products on every refresh: the pool goes to the client, which shuffles it.
import type { Product } from "@/types/shop";
import RelatedProducts from "./RelatedProducts";

export default async function RelatedSection({ pool, productId }: { pool: Promise<Product[]>; productId: number }) {
  return <RelatedProducts pool={(await pool).filter((p) => p.id !== productId)} />;
}

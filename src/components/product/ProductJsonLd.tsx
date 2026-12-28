// src/components/product/ProductJsonLd.tsx
// Product structured data (schema.org) for Google: name, images, price, stock, brand, rating. Server only, no JS sent.
import { plainText } from "@/lib/html";
import { SITE_URL } from "@/lib/siteUrl";
import type { Reviews } from "@/lib/wpReviews";
import type { Product } from "@/types/shop";

const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);

export default function ProductJsonLd({ product: p, reviews }: { product: Product; reviews: Reviews }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: plainText(p.name),
    url: abs(p.path),
    image: p.images.map((i) => abs(i.src)).slice(0, 5),
    description: plainText(p.shortDescription || p.description).slice(0, 500),
    ...(p.sku ? { sku: p.sku } : {}),
    ...(/^(\d{8}|\d{12,14})$/.test(p.upc ?? "") ? { gtin: p.upc } : {}), // only a real GTIN length, else Google flags it
    ...(p.brand ? { brand: { "@type": "Brand", name: plainText(p.brand.name) } } : {}),
    offers: {
      "@type": "Offer",
      url: abs(p.path),
      priceCurrency: "EUR",
      price: (p.price / 100).toFixed(2),
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(reviews.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count } } : {}),
  };
  // "<" escaped: a product text can never close the script tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }} />;
}

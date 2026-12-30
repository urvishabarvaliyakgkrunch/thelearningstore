// src/app/product/[slug]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { preload } from "react-dom";
import ProductPage from "@/components/product/ProductPage";
import ProductSkeleton from "@/components/product/ProductSkeleton";
import { getHomeProducts } from "@/lib/wpHome";
import { plainText } from "@/lib/html";
import { getProductBundle } from "@/lib/wpProductView";

// ONE sample at deploy (the home page's first best seller, read from the home cache = no extra WP call). With a sample,
// every other product is rendered on its FIRST visit and then kept as a whole static page (ISR/CDN): later visits need
// no function run and no WP call, until WP clears tag product-<slug> (product / stock save) or the "days" lifetime ends.
export async function generateStaticParams() {
  // `next dev` calls this on EVERY product visit and its cached read was asked again each time (one home-products WP call per
  // page view): in dev the sample is not needed, every product renders on demand anyway
  if (process.env.NODE_ENV === "development") return [{ slug: "__placeholder__" }];
  const first = (await getHomeProducts()).topSellers[0]?.href ?? "";
  return [{ slug: first.split("/").filter(Boolean).pop() ?? "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { product: p } = await getProductBundle(slug); // never throws: a failed read = default title
  if (!p) return {};
  const description = plainText(p.shortDescription || p.description).slice(0, 160);
  return {
    title: p.name,
    ...(description ? { description } : {}),
    alternates: { canonical: p.path },
    openGraph: { title: p.name, url: p.path, ...(p.image ? { images: [p.image.src] } : {}) },
  };
}

async function Inner({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  return <ProductPage slug={slug} />;
}

export default function Page(props: PageProps<"/product/[slug]">) {
  // the star rating (WooCommerce icon font) is in the streamed part: without this the font was asked only then, and the browser
  // hides text in a font that is still loading = empty space before "Write a review" for a moment
  preload("/fonts/WooCommerce.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <div className="woocommerce woocommerce-page single-product addonify-qv-btn-over-image">
      <Suspense fallback={<ProductSkeleton />}>
        <Inner {...props} />
      </Suspense>
    </div>
  );
}

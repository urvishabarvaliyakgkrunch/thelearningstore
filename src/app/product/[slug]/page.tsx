// src/app/product/[slug]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ProductPage from "@/components/product/ProductPage";
import { getProducts } from "@/lib/wc";
import { getProductBundle } from "@/lib/wpProductView";

// Top 40 best sellers are built at deploy time; every other product is built on its first visit, then cached.
// Cache Components needs at least one param: if WP does not answer at build time we return a placeholder (-> 404 page).
export async function generateStaticParams() {
  const { items } = await getProducts({ orderby: "popularity", perPage: 40 });
  return items.length ? items.map((p) => ({ slug: p.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { product: p } = await getProductBundle(slug); // never throws: a failed read = default title
  return p ? { title: p.name } : {};
}

async function Inner({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  return <ProductPage slug={slug} />;
}

export default function Page(props: PageProps<"/product/[slug]">) {
  return (
    <div className="woocommerce woocommerce-page single-product addonify-qv-btn-over-image">
      <Suspense fallback={<main id="main" className="site-main" role="status" aria-label="Loading product" style={{ minHeight: 600 }} />}>
        <Inner {...props} />
      </Suspense>
    </div>
  );
}

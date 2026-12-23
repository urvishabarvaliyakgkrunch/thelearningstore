// src/app/product/[slug]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ProductPage from "@/components/product/ProductPage";
import { getProduct } from "@/lib/wc";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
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

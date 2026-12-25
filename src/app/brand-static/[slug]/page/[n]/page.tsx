// src/app/brand-static/[slug]/page/[n]/page.tsx
// STATIC COPY of /brand/<slug>/page/N/ for URLs without a filter (see ../../page.tsx). Params only, no searchParams.
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { firstBrandSlug } from "@/components/shop/brandMeta";

export async function generateStaticParams() {
  return [{ slug: await firstBrandSlug(), n: "2" }];
}

async function Inner({ params }: PageProps<"/brand-static/[slug]/page/[n]">) {
  const { slug, n } = await params;
  return <ShopRoute segments={null} page={Number(n) || 1} searchParams={Promise.resolve({})} bodyClass="tax-product_brand" mode={{ brandSlug: slug }} />;
}

export default function Page(props: PageProps<"/brand-static/[slug]/page/[n]">) {
  return <Suspense fallback={<ShopSkeleton sidebar={false} />}><Inner {...props} /></Suspense>;
}

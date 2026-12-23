// src/app/product-category/[...path]/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopRoute from "@/components/shop/ShopRoute";

export const metadata: Metadata = { title: "Shop" };

// /product-category/a/b/ and /product-category/a/b/page/2/
async function Inner({ params, searchParams }: PageProps<"/product-category/[...path]">) {
  const { path } = await params;
  const at = path.indexOf("page");
  const segments = at >= 0 ? path.slice(0, at) : path;
  const page = at >= 0 ? Number(path[at + 1]) || 1 : 1;
  return <ShopRoute segments={segments} page={page} searchParams={searchParams} bodyClass="tax-product_cat" />;
}

export default function Page(props: PageProps<"/product-category/[...path]">) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}

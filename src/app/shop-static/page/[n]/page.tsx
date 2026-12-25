// src/app/shop-static/page/[n]/page.tsx
// STATIC COPY of /shop/page/N/ for URLs without a filter (see ../../page.tsx). Params only, no searchParams.
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopRoute from "@/components/shop/ShopRoute";
import { pageMetadata } from "@/lib/wpPageTitle";

// Cache Components needs at least one path at build; the other page numbers are built on their first visit
export function generateStaticParams() {
  return [{ n: "2" }];
}

export const generateMetadata = (): Promise<Metadata> => pageMetadata("shop");

async function Inner({ params }: PageProps<"/shop-static/page/[n]">) {
  const { n } = await params;
  return <ShopRoute segments={null} page={Number(n) || 1} searchParams={Promise.resolve({})} bodyClass="woocommerce-shop" />;
}

export default function Page(props: PageProps<"/shop-static/page/[n]">) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}

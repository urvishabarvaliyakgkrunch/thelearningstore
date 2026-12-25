// src/app/color/[...path]/page.tsx
// /color/<slug>/ and /color/<slug>/page/2/ : products of one Color (the links in the product's "Additional information" tab)
// Per-request copy: only reached when the URL has a filter. A plain URL is rewritten to /color-static/ (next.config.ts).
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { COLOR_TAXONOMY, colorMetadata, splitColorPath } from "@/components/shop/colorMeta";

type ColorProps = { params: Promise<{ path: string[] }>; searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ params }: ColorProps): Promise<Metadata> {
  return colorMetadata((await params).path);
}

async function Inner({ params, searchParams }: ColorProps) {
  const { slug, page } = splitColorPath((await params).path);
  return <ShopRoute segments={null} page={page} searchParams={searchParams} bodyClass="tax-pa_color" mode={{ attr: { taxonomy: COLOR_TAXONOMY, slug } }} />;
}

export default function Page(props: ColorProps) {
  return (
    <Suspense fallback={<ShopSkeleton sidebar={false} />}>
      <Inner {...props} />
    </Suspense>
  );
}

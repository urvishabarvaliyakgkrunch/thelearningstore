// src/app/color-static/[...path]/page.tsx
// STATIC COPY of /color/<slug>/ (and /page/N/) for URLs without a filter (next.config.ts rewrites it here; the address
// does not change). Params only, no searchParams: built once per colour, then served from the CDN.
// Opened directly it redirects to /color/....
import type { Metadata } from "next";
import { Suspense } from "react";
import ShopSkeleton from "@/components/shop/ShopSkeleton";
import ShopRoute from "@/components/shop/ShopRoute";
import { COLOR_TAXONOMY, colorMetadata, splitColorPath } from "@/components/shop/colorMeta";
import { firstAttrTermSlug } from "@/lib/wpAttrTerms";

type ColorProps = PageProps<"/color-static/[...path]">;

export async function generateStaticParams() {
  return [{ path: [await firstAttrTermSlug(COLOR_TAXONOMY)] }];
}

export async function generateMetadata({ params }: ColorProps): Promise<Metadata> {
  return colorMetadata((await params).path);
}

async function Inner({ params }: ColorProps) {
  const { slug, page } = splitColorPath((await params).path);
  return <ShopRoute segments={null} page={page} searchParams={Promise.resolve({})} bodyClass="tax-pa_color" mode={{ attr: { taxonomy: COLOR_TAXONOMY, slug } }} />;
}

export default function Page(props: ColorProps) {
  return (
    <Suspense fallback={<ShopSkeleton sidebar={false} />}>
      <Inner {...props} />
    </Suspense>
  );
}

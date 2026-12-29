// src/components/product/ProductPage.tsx
import { REL_SECTION } from "@/components/home/cardStyles";
import NavLink from "@/components/layout/NavLink";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCardsSkeleton } from "@/components/shop/ShopSkeleton";
import ShopBreadcrumb from "@/components/shop/ShopBreadcrumb";
import { decode, euro, exTax, salePercent } from "@/lib/html";
import { getProductBundle, getRelatedPool } from "@/lib/wpProductView";
import ProductGallery from "./ProductGallery";
import ProductJsonLd from "./ProductJsonLd";
import ProductMeta from "./ProductMeta";
import ProductPurchase from "./ProductPurchase";
import ProductSummaryBox from "./ProductSummaryBox";
import RelatedSection from "./RelatedSection";
import ReviewLink from "./ReviewLink";
import SummaryTabs from "./SummaryTabs";

export default async function ProductPage({ slug }: { slug: string }) {
  // First screen = ONE bundle (cold: one WP call): product, reviews, variations, brand logo
  const bundle = await getProductBundle(slug);
  // WP did not answer: "Try again" page, never a 404 (at `next build` the old rule stays: 404 for a minute, so one hiccup cannot fail the deploy)
  if (bundle.failed && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("The shop could not load this product right now.");
  const product = bundle.product;
  if (!product) notFound();
  // Second call only for a product that exists: a wrong address or a busy WP costs one call, not two. Not awaited: it streams in below.
  const relatedPool = getRelatedPool(slug);
  const reviews = bundle.reviews;

  return (
    <main id="main" className="site-main" role="main">
      <ProductJsonLd product={product} reviews={reviews} />
      <ShopBreadcrumb crumbs={[{ name: decode(product.name) }]} />
      <div id={`product-${product.id}`} className={`product type-product ${product.inStock ? "instock" : "outofstock"} product-type-${product.variable ? "variable" : "simple"}`}>
        <h1 className="product_title entry-title">{product.name}</h1>
        <div className="kg-product-top">
          <ProductGallery images={product.images} name={product.name} inStock={product.inStock} sale={salePercent(product)} />
          <div className="summary entry-summary">
            <SummaryTabs description={product.description || product.shortDescription} attributes={product.attributes ?? []} reviews={reviews} productId={product.id} productName={product.name} />
            <div className="kg-single-product-reviews">
              <div className="star-rating" role="img" aria-label={reviews.count ? `Rated ${reviews.average.toFixed(1)} out of 5` : "No reviews yet"}><span style={{ width: `${Math.round(reviews.average * 20)}%` }}>Rated {reviews.average.toFixed(1)} out of 5</span></div>
              <ReviewLink count={reviews.count} />
            </div>
            <div className="kg-single-product-purchase">
              <p className="price">
                {salePercent(product) ? (
                  <>
                    <del><span className="woocommerce-Price-amount amount"><bdi>{euro(product.regularPrice)}</bdi></span></del>
                    <ins><span className="woocommerce-Price-amount amount"><bdi>{euro(product.price)}</bdi></span></ins>
                  </>
                ) : (
                  <span className="woocommerce-Price-amount amount"><bdi>{euro(product.price)}</bdi></span>
                )}
              </p>
              {exTax(product.exTax) && (
                <div className="kg-product__single-ex-tax">
                  <span className="kg-product__single-ex-tax-label">Ex Tax:</span> <span className="kg-product__single-ex-tax-value"><span className="woocommerce-Price-amount amount">{exTax(product.exTax)}</span></span>
                </div>
              )}
              <ProductMeta product={product} logo={bundle.brandLogo} />
            </div>
            {product.variable && <Suspense fallback={<div role="status" aria-label="Loading options" style={{ minHeight: 120 }} />}><ProductPurchase id={product.id} inStock={product.inStock} rows={bundle.variations} /></Suspense>}
            <ProductSummaryBox product={product} />
          </div>
        </div>
        {product.tags?.length > 0 && (
          <div className="kg-product-tags" aria-label="Product tags">
            <span className="kg-product-tags__label">Tags:</span>
            <div className="kg-product-tags__list">
              {product.tags.map((t) => <NavLink key={t.path} className="kg-product-tags__tag" href={t.path}>{t.name}</NavLink>)}
            </div>
          </div>
        )}
        {/* second call, streamed after the first screen */}
        <Suspense fallback={<div className={REL_SECTION} role="status" aria-label="Loading related products" style={{ minHeight: 360 }}><ProductCardsSkeleton count={5} columns={4} /></div>}>
          <RelatedSection pool={relatedPool} productId={product.id} />
        </Suspense>
      </div>
    </main>
  );
}

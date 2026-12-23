// src/components/product/ProductPage.tsx
import { notFound } from "next/navigation";
import ShopBreadcrumb from "@/components/shop/ShopBreadcrumb";
import { decode, euro, exTax } from "@/lib/html";
import { getProduct, getProducts } from "@/lib/wc";
import ProductGallery from "./ProductGallery";
import ProductMeta from "./ProductMeta";
import ProductSummaryBox from "./ProductSummaryBox";
import RelatedProducts from "./RelatedProducts";
import SummaryTabs from "./SummaryTabs";

export default async function ProductPage({ slug }: { slug: string }) {
  const product = await getProduct(slug);
  if (!product) notFound();

  // One list call: first 8 products of the same category, minus this one
  const catId = product.categories[product.categories.length - 1]?.id;
  const sameCat = catId ? await getProducts({ category: catId, perPage: 9 }) : { items: [] };
  const others = sameCat.items.filter((p) => p.id !== product.id);

  return (
    <main id="main" className="site-main" role="main">
      <ShopBreadcrumb crumbs={[{ name: decode(product.name) }]} />
      <div id={`product-${product.id}`} className={`product type-product ${product.inStock ? "instock" : "outofstock"} product-type-simple`}>
        <h1 className="product_title entry-title">{product.name}</h1>
        <div className="kg-product-top">
          <ProductGallery images={product.images} name={product.name} />
          <div className="summary entry-summary">
            <SummaryTabs description={product.description || product.shortDescription} reviewCount={product.reviewCount} productName={product.name} />
            <div className="kg-single-product-reviews">
              <div className="star-rating" role="img" aria-label="No reviews yet"><span style={{ width: "0%" }}>Rated 0 out of 5</span></div>
              <a className="woocommerce-review-link" href="#reviews">Write a review</a>
            </div>
            <div className="kg-single-product-purchase">
              <p className="price"><span className="woocommerce-Price-amount amount"><bdi>{euro(product.price)}</bdi></span></p>
              <div className="kg-product__single-ex-tax">
                <span className="kg-product__single-ex-tax-label">Ex Tax:</span> <span className="kg-product__single-ex-tax-value"><span className="woocommerce-Price-amount amount">{exTax(product.price)}</span></span>
              </div>
              <ProductMeta product={product} />
            </div>
            <ProductSummaryBox product={product} />
          </div>
        </div>
        <RelatedProducts related={others.slice(0, 4)} bought={others.slice(4, 8)} />
      </div>
    </main>
  );
}

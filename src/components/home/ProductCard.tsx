// src/components/home/ProductCard.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import QuickViewButton from "@/components/quickview/QuickViewButton";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { wpImageOr } from "@/lib/wpUrl";
import type { ProductCardData } from "@/types/home";

const QuickViewIcon = () => (
  <svg className="kg-qv-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
    <path d="M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const CartSmall = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6h15l-1.5 9h-12z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="9" cy="20" r="1.5" fill="currentColor" />
    <circle cx="18" cy="20" r="1.5" fill="currentColor" />
    <path d="M6 6 5 3H2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// One slide of the product slider. Wishlist/compare icons come from the copied CSS (::before masks)
// eager: a slide visible at first (Swiper lays slides out only after the JS runs, a lazy image waited for that)
export default function ProductCard({ p, showNew, eager }: { p: ProductCardData; showNew?: boolean; eager?: boolean }) {
  const cart = p.inStock ? (
    <AddToCartButton
      productId={p.id}
      options={p.variable ? { id: p.id, name: p.name, path: p.href, image: p.fullImage ?? p.image, price: p.priceMinor ?? 0, exTax: p.exTaxMinor, inStock: p.inStock, description: p.description ?? "", variable: true } : undefined}
      className="tls-product-card__cart add_to_cart_button ajax_add_to_cart"
      ariaLabel={`Add “${p.name}” to your cart`}
      label={showNew ? <><CartSmall /><span>Add to Cart</span></> : "Add to Cart"}
    />
  ) : (
    <button type="button" className="tls-product-card__cart tls-product-card__cart--oos" disabled>Out Of Stock</button>
  );
  const actions = (
    <div className="tls-product-card__actions">
      <span className="tls-product-card__action" aria-label="Add to Wish List" data-tooltip="Add to Wish List">
        <WishlistButton productId={p.id} name={p.name} image={p.image} />
      </span>
      <span className="tls-product-card__action" aria-label="Compare this Product" data-tooltip="Compare this Product">
        <CompareButton productId={p.id} className="button addonify-cp-button addonify-cp-shortcode-button" />
      </span>
    </div>
  );

  return (
    <article className="swiper-slide tls-product-card">
      <div className="tls-product-card__image">
        <span className="tls-product-card__quickview-wrap">
          <QuickViewButton tooltip className="button adfy-quick-view-button addonify-qvm-button tls-product-card__quickview" data={{ id: p.id, name: p.name, path: p.href, image: p.fullImage ?? p.image, price: p.priceMinor ?? Math.round(Number(p.price.replace(/[^0-9.]/g, "")) * 100), exTax: p.exTaxMinor, inStock: p.inStock, description: p.description ?? "", variable: p.variable }}>
            <span className="icon"><QuickViewIcon /></span>
          </QuickViewButton>
        </span>
        {!p.inStock && <span className="tls-product-card__oos">Out Of Stock</span>}
        {p.isNew && (
          <span className="tls-product-card__badges"><span className="tls-product-card__badge">New</span></span>
        )}
        <Link href={p.href}>
          <Image className="kg-thumb-crop" src={wpImageOr(p.fullImage || p.image)} alt={p.name} width={300} height={300} sizes="(max-width: 760px) 50vw, 300px" loading={eager ? "eager" : "lazy"} />
        </Link>
      </div>
      <div className="tls-product-card__body">
        <Link className="tls-product-card__name" href={p.href}>{p.name}</Link>
        <div className="tls-product-card__price">{p.price}</div>
        {showNew ? <div className="tls-product-card__footer">{cart}{actions}</div> : <>{cart}{actions}</>}
      </div>
    </article>
  );
}

// src/components/home/ProductCard.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import QuickViewButton from "@/components/quickview/QuickViewButton";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { wpImageOr } from "@/lib/wpUrl";
import type { ProductCardData } from "@/types/home";
import { BADGE, BADGES, HOME_QV, HOME_ACTION, HOME_BODY, HOME_CARD, HOME_CART_OOS, HOME_FOOTER, HOME_IMG, HOME_PRICE, IMG_LINK, OOS_RIBBON, QV_WRAP, homeActions, homeCart, homeImage, homeName } from "./cardStyles";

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
      className={`add_to_cart_button ajax_add_to_cart ${homeCart(!!showNew)}`}
      ariaLabel={`Add “${p.name}” to your cart`}
      label={showNew ? <><CartSmall /><span>Add to Cart</span></> : "Add to Cart"}
    />
  ) : (
    <button type="button" className={HOME_CART_OOS} disabled>Out Of Stock</button>
  );
  const actions = (
    <div className={homeActions(!!showNew)}>
      <span className={HOME_ACTION} aria-label="Add to Wish List" data-tooltip="Add to Wish List">
        <WishlistButton productId={p.id} name={p.name} image={p.image} />
      </span>
      <span className={HOME_ACTION} aria-label="Compare this Product" data-tooltip="Compare this Product">
        <CompareButton productId={p.id} className="button addonify-cp-button addonify-cp-shortcode-button" />
      </span>
    </div>
  );

  return (
    <article className={HOME_CARD}>
      <div className={homeImage(!!showNew)}>
        <span className={QV_WRAP}>
          <QuickViewButton tooltip className={`adfy-quick-view-button addonify-qvm-button ${HOME_QV}`} data={{ id: p.id, name: p.name, path: p.href, image: p.fullImage ?? p.image, price: p.priceMinor ?? Math.round(Number(p.price.replace(/[^0-9.]/g, "")) * 100), exTax: p.exTaxMinor, inStock: p.inStock, description: p.description ?? "", variable: p.variable }}>
            <span className="icon"><QuickViewIcon /></span>
          </QuickViewButton>
        </span>
        {!p.inStock && <span className={OOS_RIBBON}>Out Of Stock</span>}
        {p.isNew && (
          <span className={BADGES}><span className={BADGE}>New</span></span>
        )}
        <Link className={IMG_LINK} href={p.href}>
          <Image className={`kg-thumb-crop ${HOME_IMG}`} src={wpImageOr(p.fullImage || p.image)} alt={p.name} width={300} height={300} sizes="(max-width: 760px) 50vw, 300px" loading={eager ? "eager" : "lazy"} />
        </Link>
      </div>
      <div className={HOME_BODY}>
        <Link className={homeName(!!showNew)} href={p.href}>{p.name}</Link>
        <div className={HOME_PRICE}>{p.price}</div>
        {showNew ? <div className={HOME_FOOTER}>{cart}{actions}</div> : <>{cart}{actions}</>}
      </div>
    </article>
  );
}

// src/components/shop/LoopCard.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import NavLink from "@/components/layout/NavLink";
import LoopAddToCart from "@/components/cart/LoopAddToCart";
import CompareButton from "@/components/lists/CompareButton";
import WishlistButton from "@/components/lists/WishlistButton";
import QuickViewButton from "@/components/quickview/QuickViewButton";
import { decode, euro, exTax, plainText, salePercent } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import type { Product } from "@/types/shop";
import { BRAND_LINK, CARD, CARD_DESC, CARD_EXTRAS, CARD_IMG, CARD_LINK, CARD_META, CARD_PRICE, CARD_QV, CARD_TITLE, CARD_TITLE_LINK, CARD_WRAP, CART_BOX, CART_ROW, META_ITEM, META_LABEL, OOS_BADGE, PRICE_AMOUNT, PRICE_EX, PRICE_NEW, PRICE_OLD, SALE_BADGE } from "./loopCardStyles";

// One product in the shop grid / list (same markup as the WP loop item)
export default function LoopCard({ p, priority }: { p: Product; priority?: boolean }) {
  const desc = plainText(p.shortDescription);
  const sale = salePercent(p);
  return (
    <li className={`product type-product ${p.inStock ? "instock" : "outofstock"} ${CARD}`}>
      <Link href={p.path} className={`woocommerce-LoopProduct-link woocommerce-loop-product__link ${CARD_LINK}`}>
        {sale && <span className={`onsale ${SALE_BADGE}`}>{sale}</span>}
        {!p.inStock && <span className={`kg-product__oos-badge ${OOS_BADGE}`}>Out of Stock</span>}
        <Image className={`kg-thumb-crop ${CARD_IMG}`} src={wpImageOr(p.image?.src)} alt={p.name} width={300} height={300} sizes="(max-width: 760px) 100vw, 300px" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
      </Link>
      <QuickViewButton className={CARD_QV} data={{ id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, regularPrice: p.regularPrice, onSale: p.onSale, exTax: p.exTax, inStock: p.inStock, description: p.description || p.shortDescription, variable: p.variable, maxQty: p.maxQty }} />
      <div className={`tls-product-card__wrap ${CARD_WRAP}`}>
        <div className={`tls-product-card__meta kg-product__meta ${CARD_META}`}>
          {p.brand && (
            <div className={`kg-product__brand ${META_ITEM}`}>
              <span className={`kg-product__brand-label ${META_LABEL}`}>Brand:</span> <span className="kg-product__brand-value"><NavLink className={BRAND_LINK} href={p.brand.path}>{p.brand.name}</NavLink></span>
            </div>
          )}
          {p.sku && (
            <div className={`kg-product__model ${META_ITEM}`}><span className={`kg-product__model-label ${META_LABEL}`}>Model:</span> <span className="kg-product__model-value text-tls-muted">{p.sku}</span></div>
          )}
        </div>
        <div className={`tls-product-card__title ${CARD_TITLE}`}><Link className={`kg-product__title ${CARD_TITLE_LINK}`} href={p.path}>{decode(p.name)}</Link></div>
        {desc && <div className={`tls-product-card__desc kg-product__desc ${CARD_DESC}`}><p>{desc}</p></div>}
        <div className={`tls-product-card__price kg-product__price ${CARD_PRICE}`}>
          <span className="kg-product__price-main block"><span className={PRICE_AMOUNT}>
            {sale ? (
              <>
                <del className={PRICE_OLD}><span className="woocommerce-Price-amount amount"><bdi>{euro(p.regularPrice)}</bdi></span></del>
                <ins className={PRICE_NEW}><span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span></ins>
              </>
            ) : (
              <span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span>
            )}
          </span></span>
          {exTax(p.exTax) && (
            <span className={`tls-product-card__price-ex kg-product__price-ex ${PRICE_EX}`}>
              <span className="kg-product__price-ex-label"> Ex Tax: </span> <span className="kg-product__price-ex-value"><span className="woocommerce-Price-amount amount">{exTax(p.exTax)}</span></span>
            </span>
          )}
        </div>
        <div className={`tls-product-card__addtocart-wrap ${CART_ROW}`}>
          <div className={`tls-product-card__addtocart ${CART_BOX}`}>
            <LoopAddToCart productId={p.id} inStock={p.inStock} maxQty={p.maxQty} options={p.variable ? { id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, exTax: p.exTax, inStock: p.inStock, description: "", variable: true } : undefined} />
          </div>
          <div className={`tls-product-card__extras kg-product__actions ${CARD_EXTRAS}`}>
            <span className="kg-action-tooltip" data-tooltip="Add to Wish List" aria-label="Add to Wish List">
              <WishlistButton productId={p.id} name={decode(p.name)} image={p.image?.src ?? null} />
            </span>
            <span className="kg-action-tooltip" data-tooltip="Compare this Product" aria-label="Compare this Product">
              <CompareButton productId={p.id} />
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}

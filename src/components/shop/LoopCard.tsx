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

const Mag = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.031 16.6168L22.3137 20.8995L20.8995 22.3137L16.6168 18.031C15.0769 19.263 13.124 20 11 20C6.032 20 2 15.968 2 11C2 6.032 6.032 2 11 2C15.968 2 20 6.032 20 11C20 13.124 19.263 15.0769 18.031 16.6168ZM16.0247 15.8748C17.2475 14.6146 18 12.8956 18 11C18 7.1325 14.8675 4 11 4C7.1325 4 4 7.1325 4 11C4 14.8675 7.1325 18 11 18C12.8956 18 14.6146 17.2475 15.8748 16.0247L16.0247 15.8748Z" />
  </svg>
);

// One product in the shop grid / list (same markup as the WP loop item)
export default function LoopCard({ p, priority }: { p: Product; priority?: boolean }) {
  const desc = plainText(p.shortDescription);
  const sale = salePercent(p);
  return (
    <li className={`product type-product ${p.inStock ? "instock" : "outofstock"}`}>
      <Link href={p.path} className="woocommerce-LoopProduct-link woocommerce-loop-product__link">
        {sale && <span className="onsale">{sale}</span>}
        {!p.inStock && <span className="kg-product__oos-badge">Out of Stock</span>}
        <Image className="kg-thumb-crop" src={wpImageOr(p.image?.src)} alt={p.name} width={300} height={300} sizes="(max-width: 760px) 100vw, 300px" priority={priority} />
      </Link>
      <QuickViewButton className="button addonify-qvm-button" data={{ id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, regularPrice: p.regularPrice, onSale: p.onSale, exTax: p.exTax, inStock: p.inStock, description: p.description || p.shortDescription, variable: p.variable, maxQty: p.maxQty }}>
        <span className="icon"><Mag /></span>
      </QuickViewButton>
      <div className="tls-product-card__wrap">
        <div className="tls-product-card__meta kg-product__meta">
          {p.brand && (
            <div className="kg-product__brand">
              <span className="kg-product__brand-label">Brand:</span> <span className="kg-product__brand-value"><NavLink href={p.brand.path}>{p.brand.name}</NavLink></span>
            </div>
          )}
          {p.sku && (
            <div className="kg-product__model"><span className="kg-product__model-label">Model:</span> <span className="kg-product__model-value">{p.sku}</span></div>
          )}
        </div>
        <div className="tls-product-card__title"><Link className="kg-product__title" href={p.path}>{decode(p.name)}</Link></div>
        {desc && <div className="tls-product-card__desc kg-product__desc"><p>{desc}</p></div>}
        <div className="tls-product-card__price kg-product__price">
          <span className="kg-product__price-main"><span className="price">
            {sale ? (
              <>
                <del><span className="woocommerce-Price-amount amount"><bdi>{euro(p.regularPrice)}</bdi></span></del>
                <ins><span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span></ins>
              </>
            ) : (
              <span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span>
            )}
          </span></span>
          {exTax(p.exTax) && (
            <span className="tls-product-card__price-ex kg-product__price-ex">
              <span className="kg-product__price-ex-label"> Ex Tax: </span> <span className="kg-product__price-ex-value"><span className="woocommerce-Price-amount amount">{exTax(p.exTax)}</span></span>
            </span>
          )}
        </div>
        <div className="tls-product-card__addtocart-wrap">
          <div className="tls-product-card__addtocart">
            <LoopAddToCart productId={p.id} inStock={p.inStock} maxQty={p.maxQty} options={p.variable ? { id: p.id, name: p.name, path: p.path, image: p.image?.src ?? null, price: p.price, exTax: p.exTax, inStock: p.inStock, description: p.description || p.shortDescription, variable: true } : undefined} />
          </div>
          <div className="tls-product-card__extras kg-product__actions">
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

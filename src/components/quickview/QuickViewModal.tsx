// src/components/quickview/QuickViewModal.tsx
"use client";

import { optimizeHtmlImages } from "@/lib/htmlImages";
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import CompareButton from "@/components/lists/CompareButton";
import VariationPicker from "@/components/product/VariationPicker";
import WishlistButton from "@/components/lists/WishlistButton";
import { useDescription } from "@/hooks/useDescription";
import { useVariations } from "@/hooks/useVariations";
import { euro, exTax, salePercent } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { addToCart, getState } from "@/store/cartStore";
import { closeQuickView, getCurrent, getServerCurrent, subscribe } from "@/store/quickViewStore";
import type { QuickViewData } from "@/types/shop";

const Chevron = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d={up ? "M2.5 7.5 6 4l3.5 3.5" : "M2.5 4.5 6 8l3.5-3.5"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Content({ p }: { p: QuickViewData }) {
  const [qty, setQty] = useState(1);
  const max = p.maxQty ?? 9999; // stock for only 1: no quantity box (like WooCommerce)
  const [added, setAdded] = useState(false);
  const [more, setMore] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const { rows } = useVariations(p.id, !!p.variable);
  // Lists come without the long description: the short one shows until the long one arrives ("" = none, keep the short one)
  const desc = useDescription(p.id, p.path.split("/").filter(Boolean).pop() ?? "") || p.description;
  const sale = salePercent({ onSale: !!p.onSale, price: p.price, regularPrice: p.regularPrice ?? 0 });
  return (
    <section id="adfy-quick-view-modal-content" className="adfy-quick-view-modal-content" data-content_layout="default">
      <div className="woocommerce single-product">
        <div id={`product-${p.id}`} className={`product kg-qv-product type-product ${p.inStock ? "instock" : "outofstock"} product-type-${p.variable ? "variable" : "simple"}`}>
          <div className="kg-qv-top">
            <div className="woocommerce-product-gallery woocommerce-product-gallery--with-images woocommerce-product-gallery--columns-4 images" style={{ opacity: 1 }}>
              {sale && <span className="onsale kg-qv-onsale">{sale}</span>}
              <div className="woocommerce-product-gallery__wrapper">
                <div className="woocommerce-product-gallery__image" style={{ position: "relative", overflow: "hidden" }}>
                  <Image className="wp-post-image" src={wpImageOr(p.image)} alt={p.name} width={600} height={600} sizes="320px" loading="eager" />
                </div>
              </div>
            </div>
            <div className="summary entry-summary">
              <div className="summary-content">
                <h1 className="product_title entry-title">{p.name}</h1>
                {/* Trusted HTML from our own WordPress editor */}
                <div className={`woocommerce-product-details__short-description${more ? "" : " kg-qv-desc--collapsed"}`} dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(desc) }} />
                {desc && (
                  <span className="kg-qv-show-more" role="button" tabIndex={0} onClick={() => setMore((v) => !v)}>{more ? "Show Less" : "Show More"}</span>
                )}
                <div className={`kg-qv-stock ${p.inStock ? "in-stock" : "out-of-stock"}`}>
                  <span className="kg-qv-stock__icon" aria-hidden="true" />
                  <span className="kg-qv-stock__label">{p.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
                </div>
                <p className="price">
                  {sale ? (
                    <>
                      <del><span className="woocommerce-Price-amount amount"><bdi>{euro(p.regularPrice ?? 0)}</bdi></span></del>
                      <ins><span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span></ins>
                    </>
                  ) : (
                    <span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span>
                  )}
                </p>
                {exTax(p.exTax) && (
                  <div className="kg-qv-ex-tax">
                    <span className="kg-qv-ex-tax__label">Ex Tax:</span> <span className="kg-qv-ex-tax__value"><span className="woocommerce-Price-amount amount">{exTax(p.exTax)}</span></span>
                  </div>
                )}
              </div>
              {p.variable && (rows ? <VariationPicker rows={rows} inStock={p.inStock} cartSlot={slot} /> : <div role="status" aria-label="Loading options" style={{ minHeight: 120 }} />)}
            </div>
          </div>
          <div className="kg-qv-footer">
            {p.variable && <div ref={setSlot} className="kg-qv-var-slot" />}
            {!p.variable && <form className="cart kg-qv-simple-cart" onSubmit={async (e) => { e.preventDefault(); await addToCart(p.id, Math.min(qty, max)); /* like WP: the quick view stays open, the button shows a tick for a moment */ if (!getState().error) { setAdded(true); setTimeout(() => setAdded(false), 2500); } }}>
              {max > 1 && <div className="quantity">
                <input type="number" className="input-text qty text" name="quantity" value={qty} min={1} step={1} aria-label="Quantity" onChange={(e) => setQty(Math.min(max, Math.max(1, Number(e.target.value) || 1)))} />
                <div className="kg-qty-nav">
                  <button type="button" className="kg-qty-nav__btn kg-qty-nav__btn--up" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(max, q + 1))}><Chevron up /></button>
                  <button type="button" className="kg-qty-nav__btn kg-qty-nav__btn--down" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Chevron /></button>
                </div>
              </div>}
              {p.inStock && <button type="submit" className="button single_add_to_cart_button alt">Add to cart{added && <svg className="kg-qv-added-tick" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>}
            </form>}
            <div className="kg-qv-actions">
              <div className="kg-qv-actions__wishlist">
                <WishlistButton productId={p.id} name={p.name} image={p.image} />
              </div>
              <div className="kg-qv-actions__compare">
                <CompareButton productId={p.id} className="button addonify-cp-button addonify-cp-shortcode-button icon-position-left" />
              </div>
              <div className="kg-qv-actions__detail">
                <Link className="kg-qv-detail-btn" href={p.path} aria-label="View Detail" onClick={closeQuickView}><span className="kg-qv-detail-btn__icon" aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// One modal for the whole site (rendered in the layout); same markup as the Addonify plugin
export default function QuickViewModal() {
  const data = useSyncExternalStore(subscribe, getCurrent, getServerCurrent);
  const pathname = usePathname();

  // The page changed (cart / checkout / product link from the quick view or the "added to cart" card): the modal must close
  useEffect(() => {
    closeQuickView();
  }, [pathname]);

  useEffect(() => {
    if (!data) return;
    document.body.classList.add("addonify-qvm-is-active");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeQuickView();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("addonify-qvm-is-active");
      document.removeEventListener("keydown", onKey);
    };
  }, [data]);

  return (
    <div id="addonify-quick-view-modal-wrapper" className={data ? "play-opening-animation" : ""} data-open_animation="fade-in" data-close_animation="none">
      <div id="addonify-quick-view-modal" data-layout="default">
        <button id="addonify-quick-view-modal-close" className="adfy-qv-button" onClick={closeQuickView}>
          <span className="button-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12.0007 10.5865L16.9504 5.63672L18.3646 7.05093L13.4149 12.0007L18.3646 16.9504L16.9504 18.3646L12.0007 13.4149L7.05093 18.3646L5.63672 16.9504L10.5865 12.0007L5.63672 7.05093L7.05093 5.63672L12.0007 10.5865Z" /></svg>
          </span>
          <span className="button-label mobile">Close</span>
        </button>
        <div className="adfy-quick-view-model-inner" id="adfy-quick-view-model-inner">{data && <Content key={data.id} p={data} />}</div>
      </div>
    </div>
  );
}

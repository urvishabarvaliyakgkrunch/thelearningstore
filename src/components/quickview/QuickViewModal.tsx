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
import { useDescriptionState } from "@/hooks/useDescription";
import { useVariations } from "@/hooks/useVariations";
import { euro, exTax, salePercent } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { addToCart, getState } from "@/store/cartStore";
import { closeQuickView, getCurrent, getServerCurrent, subscribe } from "@/store/quickViewStore";
import type { QuickViewData } from "@/types/shop";
import { ACTION_ITEM, ACTIONS, ADD_BTN, COMPARE_BTN, DETAIL, DETAIL_ICON, desc as descClass, EX_TAX, FOOTER, FORM, GALLERY, IMG_BOX, IMG_WRAP, ONSALE, PRICE, PRICE_NEW, PRICE_OLD, QTY_BOX, QTY_DOWN, QTY_INPUT, QTY_NAV, QTY_UP, SHOW_LESS, SHOW_MORE, stock, stockIcon, SUMMARY, TITLE, TOP, VAR_SLOT, WISH_BTN } from "./quickViewStyles";

// The WP quick view spinner (Addonify "icon_one", the icon chosen in its settings); styled by #adfy-qvm-spinner in quickview.css
const SPINNER = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C12.5523 2 13 2.44772 13 3V6C13 6.55228 12.5523 7 12 7C11.4477 7 11 6.55228 11 6V3C11 2.44772 11.4477 2 12 2ZM12 17C12.5523 17 13 17.4477 13 18V21C13 21.5523 12.5523 22 12 22C11.4477 22 11 21.5523 11 21V18C11 17.4477 11.4477 17 12 17ZM22 12C22 12.5523 21.5523 13 21 13H18C17.4477 13 17 12.5523 17 12C17 11.4477 17.4477 11 18 11H21C21.5523 11 22 11.4477 22 12ZM7 12C7 12.5523 6.55228 13 6 13H3C2.44772 13 2 12.5523 2 12C2 11.4477 2.44772 11 3 11H6C6.55228 11 7 11.4477 7 12ZM19.0711 19.0711C18.6805 19.4616 18.0474 19.4616 17.6569 19.0711L15.5355 16.9497C15.145 16.5592 15.145 15.9261 15.5355 15.5355C15.9261 15.145 16.5592 15.145 16.9497 15.5355L19.0711 17.6569C19.4616 18.0474 19.4616 18.6805 19.0711 19.0711ZM8.46447 8.46447C8.07394 8.85499 7.44078 8.85499 7.05025 8.46447L4.92893 6.34315C4.53841 5.95262 4.53841 5.31946 4.92893 4.92893C5.31946 4.53841 5.95262 4.53841 6.34315 4.92893L8.46447 7.05025C8.85499 7.44078 8.85499 8.07394 8.46447 8.46447ZM4.92893 19.0711C4.53841 18.6805 4.53841 18.0474 4.92893 17.6569L7.05025 15.5355C7.44078 15.145 8.07394 15.145 8.46447 15.5355C8.85499 15.9261 8.85499 16.5592 8.46447 16.9497L6.34315 19.0711C5.95262 19.4616 5.31946 19.4616 4.92893 19.0711ZM15.5355 8.46447C15.145 8.07394 15.145 7.44078 15.5355 7.05025L17.6569 4.92893C18.0474 4.53841 18.6805 4.53841 19.0711 4.92893C19.4616 5.31946 19.4616 5.95262 19.0711 6.34315L16.9497 8.46447C16.5592 8.85499 15.9261 8.85499 15.5355 8.46447Z"/></svg>';

const Chevron =({ up }: { up?: boolean }) => (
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
  const { rows, loaded: optionsLoaded } = useVariations(p.id, !!p.variable);
  // Lists come without the long description; it is asked when the quick view opens ("" / failed = keep the short one)
  const long = useDescriptionState(p.id, p.path.split("/").filter(Boolean).pop() ?? "");
  const desc = long.description || p.description;
  // Like the WP quick view: only the spinner until the data is there, then the whole content at once (no short text first that
  // jumps to the long one). The content is laid out but hidden meanwhile, so the box already has its size. A product opened
  // before (same visit) has its data in memory: no spinner.
  const ready = long.loaded && optionsLoaded;
  const sale = salePercent({ onSale: !!p.onSale, price: p.price, regularPrice: p.regularPrice ?? 0 });
  return (
    <>
    {!ready && <div id="adfy-qvm-spinner" role="status" aria-label="Loading product" dangerouslySetInnerHTML={{ __html: SPINNER }} />}
    <section id="adfy-quick-view-modal-content" className="adfy-quick-view-modal-content" data-content_layout="default" style={ready ? undefined : { visibility: "hidden" }} aria-busy={!ready}>
      <div className="woocommerce single-product">
        <div id={`product-${p.id}`} className={`product kg-qv-product type-product ${p.inStock ? "instock" : "outofstock"} product-type-${p.variable ? "variable" : "simple"}`}>
          <div className={`kg-qv-top ${TOP}`}>
            <div className={`woocommerce-product-gallery woocommerce-product-gallery--with-images woocommerce-product-gallery--columns-4 images ${GALLERY}`} style={{ opacity: 1 }}>
              {sale && <span className={`onsale kg-qv-onsale ${ONSALE}`}>{sale}</span>}
              <div className={`woocommerce-product-gallery__wrapper ${IMG_WRAP}`}>
                <div className={`woocommerce-product-gallery__image ${IMG_BOX}`} style={{ position: "relative", overflow: "hidden" }}>
                  <Image className="wp-post-image" src={wpImageOr(p.image)} alt={p.name} width={600} height={600} sizes="320px" loading="eager" />
                </div>
              </div>
            </div>
            <div className={`summary entry-summary ${SUMMARY}`}>
              <div className="summary-content">
                <h1 className={`product_title entry-title ${TITLE}`}>{p.name}</h1>
                {/* Trusted HTML from our own WordPress editor */}
                <div className={`woocommerce-product-details__short-description${more ? "" : " kg-qv-desc--collapsed"} ${descClass(more)}`} dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(desc) }} />
                {desc && (
                  <span className={`kg-qv-show-more ${more ? SHOW_LESS : SHOW_MORE}`} role="button" tabIndex={0} onClick={() => setMore((v) => !v)}>{more ? "Show Less" : "Show More"}</span>
                )}
                <div className={`kg-qv-stock ${p.inStock ? "in-stock" : "out-of-stock"} ${stock(p.inStock)}`}>
                  <span className={`kg-qv-stock__icon ${stockIcon(p.inStock)}`} aria-hidden="true" />
                  <span className="kg-qv-stock__label">{p.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
                </div>
                <p className={`price ${PRICE}`}>
                  {sale ? (
                    <>
                      <del className={PRICE_OLD}><span className="woocommerce-Price-amount amount"><bdi>{euro(p.regularPrice ?? 0)}</bdi></span></del>
                      <ins className={PRICE_NEW}><span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span></ins>
                    </>
                  ) : (
                    <span className="woocommerce-Price-amount amount"><bdi>{euro(p.price)}</bdi></span>
                  )}
                </p>
                {exTax(p.exTax) && (
                  <div className={`kg-qv-ex-tax ${EX_TAX}`}>
                    <span className="kg-qv-ex-tax__label">Ex Tax:</span> <span className="kg-qv-ex-tax__value"><span className="woocommerce-Price-amount amount">{exTax(p.exTax)}</span></span>
                  </div>
                )}
              </div>
              {p.variable && (rows ? <VariationPicker rows={rows} inStock={p.inStock} cartSlot={slot} /> : <div role="status" aria-label="Loading options" style={{ minHeight: 120 }} />)}
            </div>
          </div>
          <div className={`kg-qv-footer ${FOOTER}`}>
            {p.variable && <div ref={setSlot} className={`kg-qv-var-slot ${VAR_SLOT}`} />}
            {!p.variable && <form className={`cart kg-qv-simple-cart ${FORM}`} onSubmit={async (e) => { e.preventDefault(); if (!p.inStock) return; await addToCart(p.id, Math.min(qty, max)); /* like WP: the quick view stays open, the button shows a tick for a moment */ if (!getState().error) { setAdded(true); setTimeout(() => setAdded(false), 2500); } }}>
              {max > 1 && <div className={`quantity ${QTY_BOX}`}>
                <input type="number" className={`input-text qty text ${QTY_INPUT}`} name="quantity" value={qty} min={1} step={1} aria-label="Quantity" onChange={(e) => setQty(Math.min(max, Math.max(1, Number(e.target.value) || 1)))} />
                <div className={`kg-qty-nav ${QTY_NAV}`}>
                  <button type="button" className={`kg-qty-nav__btn kg-qty-nav__btn--up ${QTY_UP}`} aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(max, q + 1))}><Chevron up /></button>
                  <button type="button" className={`kg-qty-nav__btn kg-qty-nav__btn--down ${QTY_DOWN}`} aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Chevron /></button>
                </div>
              </div>}
              {p.inStock ? <button type="submit" className={`button single_add_to_cart_button alt ${ADD_BTN}`}>Add to cart{added && <svg className="kg-qv-added-tick ml-[8px] flex-none" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>
                : <button type="button" className={`button single_add_to_cart_button alt kg-qv-oos-cart__btn uppercase ${ADD_BTN}`} disabled>Out of stock</button>}
            </form>}
            <div className={`kg-qv-actions ${ACTIONS}`}>
              <div className={`kg-qv-actions__wishlist ${ACTION_ITEM}`}>
                <WishlistButton productId={p.id} name={p.name} image={p.image} className={WISH_BTN} />
              </div>
              <div className={`kg-qv-actions__compare ${ACTION_ITEM}`}>
                <CompareButton productId={p.id} className={`button addonify-cp-button addonify-cp-shortcode-button icon-position-left ${COMPARE_BTN}`} />
              </div>
              <div className={`kg-qv-actions__detail ${ACTION_ITEM}`}>
                <Link className={`kg-qv-detail-btn ${DETAIL}`} href={p.path} aria-label="View Detail" onClick={closeQuickView}><span className={`kg-qv-detail-btn__icon ${DETAIL_ICON}`} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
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

// src/components/product/ProductGallery.tsx
"use client";

import Image from "next/image";
import { useState } from "react";
import { PLACEHOLDER_IMAGE, wpImage } from "@/lib/wpUrl";
import type { ProductImage } from "@/types/shop";
import { G_BOX, G_IMAGE, G_IMG, G_LINK, G_ONSALE, G_OOS, G_THUMB, G_THUMBS, G_VIEW, G_WRAP, thumbImg } from "./productStyles";

// Main image + thumbnail strip (same class names as the Woo flexslider markup, so the theme CSS applies)
export default function ProductGallery({ images: all, name, inStock = true, sale = null }: { images: ProductImage[]; name: string; inStock?: boolean; sale?: string | null }) {
  const [i, setI] = useState(0);
  // no image on the product: show the WooCommerce placeholder (single image, no thumbnails)
  const images = all.length ? all : [{ src: PLACEHOLDER_IMAGE, thumbnail: PLACEHOLDER_IMAGE, alt: name }];
  const current = images[i] ?? images[0];
  return (
    <div className={`woocommerce-product-gallery woocommerce-product-gallery--with-images woocommerce-product-gallery--columns-4 images ${G_BOX}`} style={{ opacity: 1 }}>
      {sale && <span className={`onsale kg-qv-onsale ${G_ONSALE}`}>{sale}</span>}
      {!inStock && <span className={`kg-sp-oos-badge ${G_OOS}`}>Out of stock</span>}
      <div className={`flex-viewport ${G_VIEW}`}>
        <div className={`woocommerce-product-gallery__wrapper ${G_WRAP}`}>
          <div className={`woocommerce-product-gallery__image flex-active-slide ${G_IMAGE}`}>
            <a className={G_LINK} href={wpImage(current.src)} onClick={(e) => e.preventDefault()}>
              <Image className={`wp-post-image ${G_IMG}`} src={wpImage(current.src)} alt={current.alt || name} width={600} height={600} sizes="(max-width: 900px) 100vw, 660px" preload loading="eager" fetchPriority="high" /* the LCP image: ahead of thumbnails / related */ />
            </a>
          </div>
        </div>
      </div>
      {images.length > 1 && (
        // thumbnails sit next to the main image (first screen): lazy ones loaded only after a scroll, so the first 8 load at once
        <ol className={`flex-control-nav flex-control-thumbs ${G_THUMBS}`}>
          {images.map((img, n) => (
            <li key={img.src} className={G_THUMB}>
              <Image className={`${n === i ? "flex-active " : ""}${thumbImg(n === i)}`} src={wpImage(img.thumbnail)} alt={img.alt || name} width={100} height={100} sizes="100px" loading={n < 8 ? "eager" : "lazy"} onClick={() => setI(n)} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

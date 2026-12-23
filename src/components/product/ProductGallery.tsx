// src/components/product/ProductGallery.tsx
"use client";

import Image from "next/image";
import { useState } from "react";
import { wpImage } from "@/lib/wpUrl";
import type { ProductImage } from "@/types/shop";

// Main image + thumbnail strip (same class names as the Woo flexslider markup, so the theme CSS applies)
export default function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [i, setI] = useState(0);
  const current = images[i];
  if (!current) return <div className="woocommerce-product-gallery images" />;
  return (
    <div className="woocommerce-product-gallery woocommerce-product-gallery--with-images woocommerce-product-gallery--columns-4 images" style={{ opacity: 1 }}>
      <div className="flex-viewport">
        <div className="woocommerce-product-gallery__wrapper">
          <div className="woocommerce-product-gallery__image flex-active-slide">
            <a href={wpImage(current.src)} onClick={(e) => e.preventDefault()}>
              <Image className="wp-post-image" src={wpImage(current.src)} alt={current.alt || name} width={600} height={600} sizes="(max-width: 900px) 100vw, 520px" priority />
            </a>
          </div>
        </div>
      </div>
      {images.length > 1 && (
        <ol className="flex-control-nav flex-control-thumbs">
          {images.map((img, n) => (
            <li key={img.src}>
              <Image className={n === i ? "flex-active" : ""} src={wpImage(img.thumbnail)} alt={img.alt || name} width={100} height={100} sizes="100px" onClick={() => setI(n)} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

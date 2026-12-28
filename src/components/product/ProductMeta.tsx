// src/components/product/ProductMeta.tsx
import Image from "next/image";
import NavLink from "@/components/layout/NavLink";
import { brandLogoOf } from "@/lib/wpProductView";
import type { Product } from "@/types/shop";

// Stock + Model/SKU/UPC block (right of the price) + brand logo box, same as the WP theme
// logo: from the one-call bundle; null = not read there, ask the brands list (old way)
export default async function ProductMeta({ product, logo: given }: { product: Product; logo: string | null }) {
  const brand = product.brand;
  const logo = given ?? (brand ? await brandLogoOf(brand.path) : "");
  const model = product.model || product.sku;
  const rows: [string, string | undefined][] = [["Model", model], ["SKU", product.sku], ["UPC", product.upc]];
  return (
    <div className="kg-single-product-meta">
      <div className="kg-single-product-meta__details">
        <div className={`kg-single-product-meta__stock ${product.inStock ? "in-stock" : "out-of-stock"}`}>
          <span className="kg-single-product-meta__stock-icon" aria-hidden="true" />
          <span className="kg-single-product-meta__stock-text">{product.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
        </div>
        <ul className="kg-single-product-meta__list">
          {rows.filter(([, v]) => v).map(([label, v]) => (
            <li key={label} className="kg-single-product-meta__item">
              <span className="kg-single-product-meta__item-label">{label}:</span> <span className="kg-single-product-meta__item-value">{v}</span>
            </li>
          ))}
        </ul>
      </div>
      {brand && (
        <div className="kg-single-product-meta__brand">
          <NavLink className="kg-single-product-meta__brand-link" href={brand.path}>
            {logo && <Image className="kg-single-product-meta__brand-logo" src={logo} alt={brand.name} width={72} height={48} sizes="72px" loading="eager" />}
            <span className="kg-single-product-meta__brand-text">{brand.name}</span>
          </NavLink>
        </div>
      )}
    </div>
  );
}

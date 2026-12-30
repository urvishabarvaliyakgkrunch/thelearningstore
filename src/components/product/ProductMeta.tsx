// src/components/product/ProductMeta.tsx
import Image from "next/image";
import NavLink from "@/components/layout/NavLink";
import { brandLogoOf } from "@/lib/wpProductView";
import type { Product } from "@/types/shop";
import { BRAND, BRAND_LINK, BRAND_LOGO, BRAND_NO_LOGO, BRAND_TEXT, META, META_DETAILS, META_ITEM, META_LIST, META_TEXT, stockBox, stockIcon } from "./productStyles";

// Stock + Model/SKU/UPC block (right of the price) + brand logo box, same as the WP theme
// logo: from the one-call bundle; null = not read there, ask the brands list (old way)
export default async function ProductMeta({ product, logo: given }: { product: Product; logo: string | null }) {
  const brand = product.brand;
  const logo = given ?? (brand ? await brandLogoOf(brand.path) : "");
  const model = product.model || product.sku;
  const rows: [string, string | undefined][] = [["Model", model], ["SKU", product.sku], ["UPC", product.upc]];
  return (
    <div className={`kg-single-product-meta ${META}`}>
      <div className={`kg-single-product-meta__details ${META_DETAILS}`}>
        <div className={`kg-single-product-meta__stock ${product.inStock ? "in-stock" : "out-of-stock"} ${stockBox(product.inStock)}`}>
          <span className={`kg-single-product-meta__stock-icon ${stockIcon(product.inStock)}`} aria-hidden="true" />
          <span className="kg-single-product-meta__stock-text">{product.inStock ? "IN STOCK" : "OUT OF STOCK"}</span>
        </div>
        <ul className={`kg-single-product-meta__list ${META_LIST}`}>
          {rows.filter(([, v]) => v).map(([label, v]) => (
            <li key={label} className={`kg-single-product-meta__item ${META_ITEM}`}>
              <span className={`kg-single-product-meta__item-label ${META_TEXT}`}>{label}:</span> <span className={`kg-single-product-meta__item-value ${META_TEXT}`}>{v}</span>
            </li>
          ))}
        </ul>
      </div>
      {brand && (
        <div className={`kg-single-product-meta__brand ${BRAND}${logo ? "" : ` ${BRAND_NO_LOGO}`}`}>
          <NavLink className={`kg-single-product-meta__brand-link ${BRAND_LINK}`} href={brand.path}>
            {logo && <Image className={`kg-single-product-meta__brand-logo ${BRAND_LOGO}`} src={logo} alt={brand.name} width={72} height={48} sizes="72px" loading="eager" />}
            <span className={`kg-single-product-meta__brand-text ${BRAND_TEXT}`}>{brand.name}</span>
          </NavLink>
        </div>
      )}
    </div>
  );
}

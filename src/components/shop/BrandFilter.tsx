// src/components/shop/BrandFilter.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { toggleHref } from "@/lib/filterUrl";
import { wpImage } from "@/lib/wpUrl";
import FilterBox from "./FilterBox";
import { BRAND_ITEM, BRAND_LINK, BRAND_LIST, BRAND_TILE, brandLogo, ITEMS } from "./filterStyles";

export type BrandTile = { id: number; slug: string; name: string; image: string };
type Props = { brands: BrandTile[]; active: string[]; base: string; query: URLSearchParams };

// "Brands" block: logo tiles, several can be chosen (?brand=a,b). Same markup/CSS as the WP WOOF filter.
export default function BrandFilter({ brands, active, base, query }: Props) {
  if (brands.length === 0) return null;
  return (
    <FilterBox title="Brands" kind="woof_container_pa_brand woof_container_brands">
      <div className={`woof_block_html_items ${ITEMS}`}>
        <ul className={`woof_list woof_list_checkbox ${BRAND_LIST}`}>
          {brands.map((b) => (
            <li key={b.id} className={`woof_term_${b.id} ${BRAND_ITEM}`}>
              <Link href={toggleHref(base, query, "brand", b.slug)} scroll={false} rel="nofollow" className={`woof_checkbox_label${active.includes(b.slug) ? " woof_checkbox_label_selected" : ""} ${BRAND_LINK}`} aria-pressed={active.includes(b.slug)}>
                <span className={`kg-brand-tile ${BRAND_TILE}`} data-kg-tooltip={b.name}>
                  <Image className={`kg-brand-logo ${brandLogo(active.includes(b.slug))}`} alt={b.name} width={38} height={38} sizes="38px" loading="eager" src={b.image ? wpImage(b.image) : "/filter-placeholder.svg"} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </FilterBox>
  );
}

// src/components/shop/BrandFilter.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { toggleHref } from "@/lib/filterUrl";
import { wpImage } from "@/lib/wpUrl";
import FilterBox from "./FilterBox";

export type BrandTile = { id: number; slug: string; name: string; image: string };
type Props = { brands: BrandTile[]; active: string[]; base: string; query: URLSearchParams };

// "Brands" block: logo tiles, several can be chosen (?brand=a,b). Same markup/CSS as the WP WOOF filter.
export default function BrandFilter({ brands, active, base, query }: Props) {
  if (brands.length === 0) return null;
  return (
    <FilterBox title="Brands" kind="woof_container_pa_brand woof_container_brands">
      <div className="woof_block_html_items">
        <ul className="woof_list woof_list_checkbox">
          {brands.map((b) => (
            <li key={b.id} className={`woof_term_${b.id}`}>
              <Link href={toggleHref(base, query, "brand", b.slug)} scroll={false} rel="nofollow" className={`woof_checkbox_label${active.includes(b.slug) ? " woof_checkbox_label_selected" : ""}`} aria-pressed={active.includes(b.slug)}>
                <span className="kg-brand-tile" data-kg-tooltip={b.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 38px logo, same file the WP filter uses */}
                  <Image className="kg-brand-logo" alt={b.name} width={38} height={38} sizes="38px" src={b.image ? wpImage(b.image) : "/filter-placeholder.svg"} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </FilterBox>
  );
}

// src/components/shop/ShopSidebar.tsx
import type { ReactNode } from "react";
import Image from "next/image";
import type { Category, CategoryNode } from "@/types/shop";
import { wpImageOr } from "@/lib/wpUrl";
import CategoryTree from "./CategoryTree";
import FilterTips from "./FilterTips";
import { FilterBar, PriceFilter, StockFilter } from "./PriceFilter";

type Props = { searchTerm?: string; tree: CategoryNode[]; current: Category | null; activeIds: number[]; maxPrice: number; minPrice?: number; clearHref: string; brandFilter?: ReactNode; subcatFilter?: ReactNode };

// Left column: category image, category tree, then the WOOF-style filter (Filter/Clear, Price, Availability, Brands, Subcategories)
export default function ShopSidebar({ searchTerm, tree, current, activeIds, maxPrice, minPrice = 0, clearHref, brandFilter, subcatFilter }: Props) {
  return (
    <aside className="kg-shop-layout__sidebar">
      {current && (
        <figure className="kg-shop-layout__cat-media">
          <Image className="kg-shop-layout__cat-img" src={wpImageOr(current.image)} alt={current.name} width={475} height={335} sizes="(max-width: 900px) 100vw, 280px" loading="eager" />
        </figure>
      )}
      <div className="kg-shop-cats__title-wrap">
        <h3 className="kg-filter-title">Category</h3>
      </div>
      <CategoryTree tree={tree} activeIds={activeIds} searchTerm={searchTerm} />
      <div className="woof woof_sid">
        <FilterBar clearHref={clearHref} />
        <div className="woof_redraw_zone">
          {maxPrice > 0 && <PriceFilter floor={minPrice} max={maxPrice} />}
          <StockFilter />
          {brandFilter}
          {subcatFilter}
        </div>
      </div>
      <FilterTips />
    </aside>
  );
}

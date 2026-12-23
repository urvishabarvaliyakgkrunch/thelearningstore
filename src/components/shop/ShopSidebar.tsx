// src/components/shop/ShopSidebar.tsx
import Image from "next/image";
import type { Category, CategoryNode } from "@/types/shop";
import { wpImage } from "@/lib/wpUrl";
import CategoryTree from "./CategoryTree";
import PriceFilter from "./PriceFilter";

type Props = { tree: CategoryNode[]; current: Category | null; activeIds: number[]; maxPrice: number };

export default function ShopSidebar({ tree, current, activeIds, maxPrice }: Props) {
  return (
    <aside className="kg-shop-layout__sidebar">
      {current?.image && (
        <figure className="kg-shop-layout__cat-media">
          <Image className="kg-shop-layout__cat-img" src={wpImage(current.image)} alt={current.name} width={475} height={335} sizes="(max-width: 900px) 100vw, 280px" priority />
        </figure>
      )}
      <div className="kg-shop-cats__title-wrap">
        <h3 className="kg-filter-title">Category</h3>
      </div>
      <CategoryTree tree={tree} activeIds={activeIds} />
      <PriceFilter max={maxPrice} />
    </aside>
  );
}

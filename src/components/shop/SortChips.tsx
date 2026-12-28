// src/components/shop/SortChips.tsx
// "Clear All" + "orderby: price high to low" bar shown above the toolbar once a sort is chosen (WP / WOOF top panel)
import Link from "@/components/layout/SkelLink";

export const SORT_LABELS: Record<string, string> = {
  popularity: "popularity", date: "newness", title: "name A to Z", "title-desc": "name Z to A", price: "price low to high",
  "price-desc": "price high to low", rating: "rating high to low", "rating-asc": "rating low to high", model: "model A to Z", "model-desc": "model Z to A",
};

export default function SortChips({ orderby, clearHref }: { orderby: string; clearHref: string }) {
  const label = SORT_LABELS[orderby];
  if (!label) return null;
  return (
    <div className="kg-search-chips kg-sort-chips">
      <Link href={clearHref} className="kg-search-chips__clear">Clear All</Link>
      <span className="kg-search-chips__text">orderby: {label}</span>
    </div>
  );
}

// src/components/shop/ShopToolbar.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useList } from "@/hooks/useList";
import { compareStore } from "@/store/listStore";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const SORTS = [
  ["menu_order", "Default"], ["title", "Name (A - Z)"], ["title-desc", "Name (Z - A)"], ["price", "Price (Low > High)"],
  ["price-desc", "Price (High > Low)"], ["rating", "Rating (Highest)"], ["rating-asc", "Rating (Lowest)"], ["model", "Model (A - Z)"], ["model-desc", "Model (Z - A)"],
];
const SHOW = [25, 50, 75, 100];

type Props = { view: "grid" | "list"; onView: (v: "grid" | "list") => void };

const Grid = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    {[1, 6, 11].flatMap((y) => [1, 6, 11].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" />))}
  </svg>
);
const List = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    {[2, 7, 12].map((y) => (
      <g key={y}><rect x="1" y={y} width="2" height="2" /><rect x="5" y={y} width="10" height="2" /></g>
    ))}
  </svg>
);

// Grid/list switch + Sort + Show. Sort/Show live in the URL (?orderby=&per_page=)
export default function ShopToolbar({ view, onView }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const compareIds = useList(compareStore);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(key, value);
    router.push(`${pathname.replace(/page\/\d+\/$/, "")}?${next.toString()}`);
  };

  return (
    <div className="kg-shop-toolbar">
      <div className="kg-shop-views">
        {(["grid", "list"] as const).map((v) => (
          <button key={v} type="button" className={`kg-shop-views__btn${view === v ? " is-active" : ""}`} aria-pressed={view === v} aria-label={`${v === "grid" ? "Grid" : "List"} view`} onClick={() => onView(v)}>
            <span className={`kg-shop-views__icon kg-shop-views__icon--${v}`} aria-hidden="true">{v === "grid" ? <Grid /> : <List />}</span>
          </button>
        ))}
      </div>
      <Link className="kg-shop-compare" href="/compare-products/">
        <span className="kg-shop-compare__icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" d="M0 0h24v24H0z" /><path d="M16 16v-4l5 5-5 5v-4H4v-2h12zM8 2v3.999L20 6v2H8v4L3 7l5-5z" /></svg>
        </span>
        <span className="kg-shop-compare__label">Product Compare</span>
        <span className="kg-shop-compare__count">{compareIds.length}</span>
      </Link>
      <div className="kg-shop-toolbar__controls">
        <div className="kg-shop-control kg-shop-sort">
          <label className="kg-shop-control__label" htmlFor="kg-shop-sort">Sort By</label>
          <select id="kg-shop-sort" className="kg-shop-control__select" aria-label="Sort By" value={params.get("orderby") ?? "menu_order"} onChange={(e) => set("orderby", e.target.value)}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="kg-shop-control kg-shop-show">
          <label className="kg-shop-control__label" htmlFor="kg-shop-show">Show</label>
          <select id="kg-shop-show" className="kg-shop-control__select kg-shop-control__select--show" aria-label="Show" value={params.get("per_page") ?? "50"} onChange={(e) => set("per_page", e.target.value)}>
            {SHOW.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

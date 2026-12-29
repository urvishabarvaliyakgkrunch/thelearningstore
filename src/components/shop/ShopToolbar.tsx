// src/components/shop/ShopToolbar.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useList } from "@/hooks/useList";
import { compareStore } from "@/store/listStore";
import { CONTROL, CONTROL_LABEL, SELECT_SHOW, SELECT_SORT, VIEW_ICON, viewBtn } from "./shopStyles";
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
    <div className="kg-shop-toolbar mx-0 mt-0 mb-[20px] flex w-full flex-wrap items-center gap-x-[14px] gap-y-[10px] border-t-[1px] border-b-[1px] [border-top-style:solid] [border-bottom-style:solid] border-t-tls-border border-b-tls-border px-0 py-[15px] max-767:gap-x-[10px]">
      <div className="inline-flex items-center gap-[8px]">
        {(["grid", "list"] as const).map((v) => (
          <button key={v} type="button" className={view === v ? `kg-shop-views__btn is-active ${viewBtn(true)}` : `kg-shop-views__btn ${viewBtn(false)}`} aria-pressed={view === v} aria-label={`${v === "grid" ? "Grid" : "List"} view`} onClick={() => onView(v)}>
            <span className={VIEW_ICON} aria-hidden="true">{v === "grid" ? <Grid /> : <List />}</span>
          </button>
        ))}
      </div>
      <Link className="mr-auto inline-flex items-center gap-[8px] text-[14px] leading-[1] font-[500] text-tls-orange! no-underline! hover:text-[#e89400]! focus:text-[#e89400]! max-767:mr-0 max-767:w-auto" href="/compare-products/">
        <span className="inline-flex h-[18px] w-[18px] shrink-0 grow-0 basis-[18px] items-center justify-center rounded-[50%] border-[1px] border-solid border-tls-orange p-[2px] text-tls-orange [&_svg]:block [&_svg]:h-[14px] [&_svg]:w-[14px] [&_svg]:fill-tls-orange!" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" d="M0 0h24v24H0z" /><path d="M16 16v-4l5 5-5 5v-4H4v-2h12zM8 2v3.999L20 6v2H8v4L3 7l5-5z" /></svg>
        </span>
        <span className="whitespace-nowrap">Product Compare</span>
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[50%] bg-tls-orange bg-none px-[5px] py-0 text-[11px] leading-[1] font-[700] text-white!">{compareIds.length}</span>
      </Link>
      <div className="ml-auto inline-flex flex-wrap items-center gap-x-[12px] gap-y-[10px] max-767:ml-0 max-767:w-full">
        <div className={CONTROL}>
          <label className={CONTROL_LABEL} htmlFor="kg-shop-sort">Sort By</label>
          <select id="kg-shop-sort" className={SELECT_SORT} aria-label="Sort By" value={params.get("orderby") ?? "menu_order"} onChange={(e) => set("orderby", e.target.value)}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className={CONTROL}>
          <label className={CONTROL_LABEL} htmlFor="kg-shop-show">Show</label>
          <select id="kg-shop-show" className={SELECT_SHOW} aria-label="Show" value={params.get("per_page") ?? "50"} onChange={(e) => set("per_page", e.target.value)}>
            {SHOW.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

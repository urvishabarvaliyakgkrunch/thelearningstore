// src/components/shop/PriceFilter.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import FilterBox from "./FilterBox";
import { BAR, CLEAR, CLEAR_ICON, EURO, FILTER_TITLE, PRICE_BOX, PRICE_INPUT, PRICE_ROW, RANGE, RANGE_BAR, RANGE_IN, RANGE_TRACK, SR_LABEL, STOCK_LABEL } from "./filterStyles";

// Price range + "In stock". They live in the URL (?min_price=&max_price=&stock=1), page resets to 1.
function useGo() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const base = pathname.replace(/page\/\d+\/$/, "");
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base, { scroll: false });
  };
  return { go, params };
}

export function PriceFilter({ max, floor = 0 }: { max: number; floor?: number }) {
  const { go, params } = useGo();
  const [min, setMin] = useState(params.get("min_price") ?? String(floor));
  const [top, setTop] = useState(params.get("max_price") ?? String(max));
  const span = Math.max(max - floor, 1);
  const lo = Math.min(Math.max(Number(min) || floor, floor), max);
  const hi = Math.min(Math.max(Number(top) || max, floor), max);
  const apply = (a = min, b = top) => go({ min_price: Number(a) > floor ? String(a) : null, max_price: Number(b) > 0 && Number(b) < max ? String(b) : null });
  // two-handle range: the handles cannot cross; the page reloads when the handle is let go
  const drag = (which: "min" | "max", v: number) => (which === "min" ? setMin(String(Math.min(v, hi))) : setTop(String(Math.max(v, lo))));
  return (
    <FilterBox column title="Price" kind="woof_price3_search_container woof_price_filter woof_fs_by_price">
      <div className={`kg-range ${RANGE}`} style={{ "--lo": `${((lo - floor) / span) * 100}%`, "--hi": `${((hi - floor) / span) * 100}%` } as React.CSSProperties}>
        <div className={`kg-range__track ${RANGE_TRACK}`}><div className={`kg-range__bar ${RANGE_BAR}`} /></div>
        <input type="range" className={`kg-range__in ${RANGE_IN}`} aria-label="Minimum price" min={floor} max={max} step={1} value={lo} onChange={(e) => drag("min", Number(e.target.value))} onPointerUp={() => apply()} onKeyUp={() => apply()} />
        <input type="range" className={`kg-range__in ${RANGE_IN}`} aria-label="Maximum price" min={floor} max={max} step={1} value={hi} onChange={(e) => drag("max", Number(e.target.value))} onPointerUp={() => apply()} onKeyUp={() => apply()} />
      </div>
      <div className={`woof_price_filter_txt_slider ${PRICE_BOX}`}>
        <div className={`woof_price_filter_txt_slider_inputs ${PRICE_ROW}`}>
          <label className={`woof_wcga_label_hide ${SR_LABEL}`} htmlFor="kg-price-from">Price from</label>
          <span className={`kg-euro ${EURO}`}>€</span>
          <input id="kg-price-from" type="number" className={`woof_price_filter_txt woof_price_filter_txt_from ${PRICE_INPUT}`} min={floor} max={max} value={min} onChange={(e) => setMin(e.target.value)} onBlur={() => apply()} />
          <label className={`woof_wcga_label_hide ${SR_LABEL}`} htmlFor="kg-price-to">Price to</label>
          <span className={`kg-euro ${EURO}`}>€</span>
          <input id="kg-price-to" type="number" className={`woof_price_filter_txt woof_price_filter_txt_to ${PRICE_INPUT}`} min={floor} max={max} value={top} onChange={(e) => setTop(e.target.value)} onBlur={() => apply()} />
        </div>
        <div className="woof_float_none" />
      </div>
    </FilterBox>
  );
}

export function StockFilter() {
  const { go, params } = useGo();
  return (
    <FilterBox title="Availability" kind="woof_checkbox_instock_container woof_container_stock woof_fs_by_instock">
      <input type="checkbox" className="woof_checkbox_instock" id="woof_checkbox_instock" checked={params.get("stock") === "1"} onChange={(e) => go({ stock: e.target.checked ? "1" : null })} />
      &nbsp;&nbsp;<label className={STOCK_LABEL} htmlFor="woof_checkbox_instock">In stock</label>
      <br />
    </FilterBox>
  );
}

// "Filter" title + red-less blue Clear button (drops every filter of this page)
export function FilterBar({ clearHref }: { clearHref: string }) {
  return (
    <div className={`kg-filter-bar ${BAR}`}>
      <span className={`kg-filter-title ${FILTER_TITLE}`}>Filter</span>
      <Link href={clearHref} scroll={false} className={`kg-filter-clear ${CLEAR}`}><span className={`kg-clear-ic ${CLEAR_ICON}`}>✖</span> Clear</Link>
    </div>
  );
}

export default PriceFilter;

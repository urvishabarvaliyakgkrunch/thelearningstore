// src/components/shop/PriceFilter.tsx
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

type Props = { max: number };

// Price range + "In stock" filters. They live in the URL (?min_price=&max_price=&stock=1), page resets to 1.
export default function PriceFilter({ max }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [min, setMin] = useState(params.get("min_price") ?? "0");
  const [top, setTop] = useState(params.get("max_price") ?? String(max));

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const base = pathname.replace(/page\/\d+\/$/, "");
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base);
  };

  const apply = () => go({ min_price: Number(min) > 0 ? min : null, max_price: Number(top) > 0 && Number(top) < max ? top : null });

  return (
    <div className="woof woof_sid">
      <div className="woof_redraw_zone">
        <div className="woof_price3_search_container woof_container woof_price_filter woof_fs_by_price">
          <div className="woof_container_inner">
            <h4>Price</h4>
            <div className="woof_price_filter_txt_slider">
              <div className="woof_price_filter_txt_slider_inputs">
                <label className="woof_wcga_label_hide" htmlFor="kg-price-from">Price from</label>
                <input id="kg-price-from" type="number" className="woof_price_filter_txt woof_price_filter_txt_from" min={0} max={max} value={min} onChange={(e) => setMin(e.target.value)} onBlur={apply} />
                &nbsp;
                <label className="woof_wcga_label_hide" htmlFor="kg-price-to">Price to</label>
                <input id="kg-price-to" type="number" className="woof_price_filter_txt woof_price_filter_txt_to" min={0} max={max} value={top} onChange={(e) => setTop(e.target.value)} onBlur={apply} />
              </div>
              <div className="woof_float_none" />
            </div>
          </div>
        </div>
        <div className="woof_checkbox_instock_container woof_container woof_container_stock woof_fs_by_instock">
          <div className="woof_container_inner">
            <input type="checkbox" className="woof_checkbox_instock" id="woof_checkbox_instock" checked={params.get("stock") === "1"} onChange={(e) => go({ stock: e.target.checked ? "1" : null })} />
            &nbsp;&nbsp;<label htmlFor="woof_checkbox_instock">In stock</label><br />
          </div>
        </div>
      </div>
    </div>
  );
}

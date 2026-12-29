// src/components/shop/SelectOptionsModal.tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCart } from "@/hooks/useCart";
import { useVariations } from "@/hooks/useVariations";
import { euro } from "@/lib/html";
import { addVariations, getState } from "@/store/cartStore";
import type { VariationPick } from "@/types/shop";

// "Select Option" of a variable product in the shop grid: the WP kg-shop-quick-cart popup (qty per choice + one Add to Cart).
// Same data as the quick view (useVariations, one cached /api/variations call per product): no extra WP call.
type Target = { id: number; name: string } | null;
let current: Target = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const openSelectOptions = (t: { id: number; name: string }) => {
  current = t;
  emit();
};
const close = () => {
  current = null;
  emit();
};

const CartIcon = () => (
  <svg className="kg-sqc-modal__add-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 18a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 18zm10 0a2 2 0 1 0 .001 4.001A2 2 0 0 0 17 18zM7.334 14h9.598c.75 0 1.407-.502 1.605-1.224l2.417-8.79A.5.5 0 0 0 20.07 3.3H6.21l-.394-1.68A1 1 0 0 0 4.842.85H2a1 1 0 0 0 0 2h2.05l2.68 11.43A2 2 0 0 0 8.68 16h9.32a1 1 0 0 0 0-2H8.68l-.346-1.48z" /></svg>
);

function Body({ t }: { t: { id: number; name: string } }) {
  const { rows, loaded } = useVariations(t.id, true);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [chosen, setChosen] = useState<Record<string, string>>({}); // "<rowId>|<attribute>" -> slug
  const [msg, setMsg] = useState("");
  const [adding, setAdding] = useState(false);
  const { busy } = useCart();

  const add = async () => {
    if (!rows) return;
    const picks: VariationPick[] = [];
    for (const r of rows) {
      const q = qty[r.id] ?? 0;
      if (q <= 0) continue;
      const missing = r.open.find((o) => !chosen[`${r.id}|${o.attribute}`]);
      if (missing) return setMsg(`Please choose ${missing.attribute} for ${r.label}.`);
      picks.push({ id: r.id, quantity: q, variation: [...r.auto, ...r.open.map((o) => ({ attribute: o.attribute, value: chosen[`${r.id}|${o.attribute}`] }))] });
    }
    if (!picks.length) return setMsg("Please choose a quantity.");
    setMsg("");
    setAdding(true);
    await addVariations(picks);
    setAdding(false);
    // like WP: the popup closes once the items are in the cart; a refusal (stock ...) shows the red card and keeps it open
    if (!getState().error) close();
  };

  return (
    <>
      <h2 className="kg-sqc-modal__title" id="kg-sqc-modal-title">{t.name}</h2>
      <div className="kg-sqc-modal__body">
        {!rows ? (
          <p className="kg-sqc-modal__loading">{loaded ? "Something went wrong. Please try again." : "Loading…"}</p>
        ) : (
          <table className="kg-sqc-table">
            <thead>
              <tr>
                <th className="kg-sqc-table__qty">Qty</th>
                <th className="kg-sqc-table__opt">{rows[0].group}</th>
                <th className="kg-sqc-table__price">Price</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`kg-sqc-row${r.inStock ? "" : " is-oos"}`}>
                  <td className="kg-sqc-table__qty">
                    {r.inStock ? (
                      <input type="number" className="kg-sqc-qty" value={qty[r.id] ?? 0} min={0} max={r.maxQty || undefined} step={1} aria-label={`Quantity for ${r.label}`} onChange={(e) => setQty({ ...qty, [r.id]: Math.max(0, Math.min(r.maxQty || Infinity, Number(e.target.value) || 0)) })} />
                    ) : (
                      <span className="kg-sqc-oos-label">Out of stock</span>
                    )}
                  </td>
                  <td className="kg-sqc-table__opt">
                    <span className="kg-sqc-opt-name">{r.label}</span>
                    {r.sku && <> <span className="kg-sqc-sku">( Sku {r.sku} )</span></>}
                    {r.open.map((o) => (
                      <select key={o.attribute} className="kg-sqc-attr" aria-label={o.attribute} value={chosen[`${r.id}|${o.attribute}`] ?? ""} onChange={(e) => setChosen({ ...chosen, [`${r.id}|${o.attribute}`]: e.target.value })}>
                        <option value="">{o.attribute}…</option>
                        {o.options.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
                      </select>
                    ))}
                  </td>
                  <td className="kg-sqc-table__price">
                    <span className={`kg-sqc-price${r.inStock ? "" : " kg-sqc-price--muted"}`}><span className="woocommerce-Price-amount amount">{euro(r.price)}</span></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="kg-sqc-modal__footer">
        {msg && <p className="kg-sqc-modal__msg" role="alert">{msg}</p>}
        <div className="kg-sqc-modal__actions">
          <button type="button" className="kg-sqc-modal__add" disabled={!rows || adding || busy} onClick={add}>
            <CartIcon />
            <span className="kg-sqc-modal__add-text">{adding ? "Adding…" : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </>
  );
}

// One popup for the whole site (rendered in the layout)
export default function SelectOptionsModal() {
  const t = useSyncExternalStore(subscribe, () => current, () => null);
  const pathname = usePathname();

  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(() => {
    if (!t) return;
    document.body.classList.add("kg-sqc-modal-open");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("kg-sqc-modal-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [t]);

  if (!t) return null;
  return (
    <div className="kg-sqc-modal is-open" role="dialog" aria-modal="true" aria-labelledby="kg-sqc-modal-title">
      <div className="kg-sqc-modal__overlay" onClick={close} />
      <div className="kg-sqc-modal__dialog" role="document">
        <button type="button" className="kg-sqc-modal__close" aria-label="Close" onClick={close}>×</button>
        <Body key={t.id} t={t} />
      </div>
    </div>
  );
}

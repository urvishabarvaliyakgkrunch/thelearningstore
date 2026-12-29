// src/components/lists/CompareDock.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import CompareSearchModal from "./CompareSearchModal";
import { useList, useListProducts } from "@/hooks/useList";
import { wpImageOr } from "@/lib/wpUrl";
import { compareButtons } from "@/store/compareButtons";
import { compareStore } from "@/store/listStore";

// Black bar at the bottom with the products chosen for comparison
export default function CompareDock() {
  const ids = useList(compareStore);
  const [searching, setSearching] = useState(false);
  const { products } = useListProducts(ids);
  const buttons = useSyncExternalStore(compareButtons.subscribe, compareButtons.count, () => 0);
  // bar shows from the first product, but only on pages that have a Compare button
  const visible = ids.length > 0 && buttons > 0;
  // the compare table page is laid out by the same body class, even though the bar itself is not shown there
  const onComparePage = (usePathname() || "").startsWith("/compare-products") && ids.length > 1;

  useEffect(() => {
    document.body.classList.toggle("addonify-compare-dock-is-visible", visible || onComparePage);
    return () => document.body.classList.remove("addonify-compare-dock-is-visible");
  }, [visible, onComparePage]);

  if (!visible) return null;
  return (
    <>
    {searching && <CompareSearchModal onClose={() => setSearching(false)} />}
    <div id="addonify-compare-dock">
      <div id="addonify-compare-dock-message" className={ids.length > 1 ? "addonify-compare-hidden" : ""}>Select more than one item for comparison.</div>
      <div id="addonify-compare-dock-inner" className="full">
        <div id="addonify-compare-dock-thumbnails">
          {ids.map((id) => {
            const p = products.find((x) => x.id === id);
            return (
              <div key={id} className="addonify-compare-dock-components" data-product_id={id}>
                <div className="addonify-compare-dock-thumbnail" data-product_id={id}>
                  <span className="addonify-compare-dock-remove-item-btn addonify-compare-docker-remove-button" role="button" tabIndex={0} aria-label="Remove" onClick={() => compareStore.remove(id)}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" /></svg>
                  </span>
                  {p && <Image src={wpImageOr(p.image)} alt={p.name} width={60} height={60} sizes="60px" />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="addonify-compare-dock-components">
          <button className="addonify-cp-fake-button" id="addonify-compare-dock-add-item" aria-label="Add product" onClick={() => setSearching(true)}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" /></svg>
          </button>
        </div>
        {/* like Addonify: with one product the dock asks for more and has no Compare button yet */}
        <div className={`addonify-compare-dock-components${ids.length < 2 ? " addonify-compare-hidden" : ""}`}>
          <Link id="addonify-compare-dock-compare-btn-link" className="addonify-dock-compare-button" href="/compare-products/">Compare</Link>
        </div>
      </div>
    </div>
    </>
  );
}

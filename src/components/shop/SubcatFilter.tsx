// src/components/shop/SubcatFilter.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useState } from "react";
import FilterBox from "./FilterBox";

export type SubcatNode = { id: number; name: string; image: string; href: string; selected: boolean; children: SubcatNode[] };

function Rows({ nodes }: { nodes: SubcatNode[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(nodes.filter((n) => n.children.some((c) => c.selected)).map((n) => n.id)));
  const flip = (id: number) => setOpen((o) => { const s = new Set(o); if (s.has(id)) s.delete(id); else s.add(id); return s; });
  return (
    <>
      {nodes.map((n) => (
        <li key={n.id} className={`woof_term_${n.id}`}>
          <Link href={n.href} scroll={false} rel="nofollow" className={`woof_checkbox_label${n.selected ? " woof_checkbox_label_selected" : ""}`} aria-pressed={n.selected}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 38px thumbnail */}
            <Image className="kg-subcat-thumb" alt={n.name} width={38} height={38} sizes="38px" src={n.image || "/filter-placeholder.svg"} />
            <span className="kg-subcat-name">{n.name}</span>
          </Link>
          {n.children.length > 0 && (
            <>
              <button type="button" className="woof_childs_list_opener" aria-expanded={open.has(n.id)} aria-label={`Show ${n.name} subcategories`} onClick={() => flip(n.id)}>
                <span>{open.has(n.id) ? "−" : "+"}</span>
              </button>
              <ul className="woof_childs_list" hidden={!open.has(n.id)}>
                <Rows nodes={n.children} />
              </ul>
            </>
          )}
        </li>
      ))}
    </>
  );
}

// "Subcategories" block: thumbnail rows, sub-levels open with +, several can be chosen (?subcat=a,b)
export default function SubcatFilter({ nodes }: { nodes: SubcatNode[] }) {
  if (nodes.length === 0) return null;
  return (
    <FilterBox title="Subcategories" kind="woof_container_product_cat woof_container_subcategories">
      <div className="woof_block_html_items">
        <ul className="woof_list woof_list_checkbox">
          <Rows nodes={nodes} />
        </ul>
      </div>
    </FilterBox>
  );
}

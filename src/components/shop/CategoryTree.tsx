// src/components/shop/CategoryTree.tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import type { CategoryNode } from "@/types/shop";

type Props = { tree: CategoryNode[]; activeIds: number[] };

function Items({ nodes, depth, open, toggle, activeIds }: { nodes: CategoryNode[]; depth: number; open: Set<number>; toggle: (id: number) => void; activeIds: number[] }) {
  return (
    <>
      {nodes.map((n) => {
        const has = n.children.length > 0;
        const isOpen = open.has(n.id);
        const cls = ["kg-shop-cats__item", has && "has-children", isOpen && "is-open", activeIds.includes(n.id) && "is-active"].filter(Boolean).join(" ");
        return (
          <li key={n.id} className={cls} style={{ "--kg-cat-depth": depth } as React.CSSProperties}>
            <div className="kg-shop-cats__row">
              <Link className="kg-shop-cats__link" href={n.path}>{n.name}</Link>
              {has && (
                <button type="button" className="kg-shop-cats__toggle" aria-expanded={isOpen} aria-label="Toggle subcategories" onClick={() => toggle(n.id)} />
              )}
            </div>
            {has && (
              <ul className="kg-shop-cats__sub" hidden={!isOpen}>
                <Items nodes={n.children} depth={depth + 1} open={open} toggle={toggle} activeIds={activeIds} />
              </ul>
            )}
          </li>
        );
      })}
    </>
  );
}

// Sidebar category accordion (open state lives in the browser)
export default function CategoryTree({ tree, activeIds }: Props) {
  // Accordion starts closed; current category and its parents are only highlighted (as in WP)
  const [open, setOpen] = useState(() => new Set<number>());
  const toggle = (id: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <nav className="kg-shop-cats">
      <ul className="kg-shop-cats__list">
        <Items nodes={tree} depth={0} open={open} toggle={toggle} activeIds={activeIds} />
      </ul>
    </nav>
  );
}

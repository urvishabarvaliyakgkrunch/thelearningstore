// src/components/shop/CategoryTree.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import { useState } from "react";
import type { CategoryNode } from "@/types/shop";
import { CATS_LIST, CATS_ROW, catsLink, catsSub, catsToggle } from "./filterStyles";

// searchTerm: on the search page a category link keeps the search word (/search/?s=word&product_cat=slug)
type Props = { tree: CategoryNode[]; activeIds: number[]; searchTerm?: string };
const hrefOf = (n: CategoryNode, term?: string) => (term === undefined ? n.path : `/search/?s=${encodeURIComponent(term)}&product_cat=${n.slug}`);

function Items({ nodes, depth, open, toggle, activeIds, term }: { nodes: CategoryNode[]; depth: number; open: Set<number>; toggle: (id: number) => void; activeIds: number[]; term?: string }) {
  return (
    <>
      {nodes.map((n) => {
        const has = n.children.length > 0;
        const isOpen = open.has(n.id);
        const cls = ["kg-shop-cats__item", has && "has-children", isOpen && "is-open", activeIds.includes(n.id) && "is-active"].filter(Boolean).join(" ");
        return (
          <li key={n.id} className={cls} style={{ "--kg-cat-depth": depth } as React.CSSProperties}>
            <div className={`kg-shop-cats__row ${CATS_ROW}`}>
              <Link className={`kg-shop-cats__link ${catsLink(depth, activeIds.includes(n.id), isOpen)}`} href={hrefOf(n, term)}>{n.name}</Link>
              {has && (
                <button type="button" className={`kg-shop-cats__toggle ${catsToggle(isOpen)}`} aria-expanded={isOpen} aria-label="Toggle subcategories" onClick={() => toggle(n.id)} />
              )}
            </div>
            {has && (
              <ul className={`kg-shop-cats__sub ${catsSub(isOpen)}`} hidden={!isOpen}>
                <Items nodes={n.children} depth={depth + 1} open={open} toggle={toggle} activeIds={activeIds} term={term} />
              </ul>
            )}
          </li>
        );
      })}
    </>
  );
}

// Sidebar category accordion (open state lives in the browser)
export default function CategoryTree({ tree, activeIds, searchTerm }: Props) {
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
      <ul className={`kg-shop-cats__list ${CATS_LIST}`}>
        <Items nodes={tree} depth={0} open={open} toggle={toggle} activeIds={activeIds} term={searchTerm} />
      </ul>
    </nav>
  );
}

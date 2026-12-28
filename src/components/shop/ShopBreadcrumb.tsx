// src/components/shop/ShopBreadcrumb.tsx
import { Fragment } from "react";
import Link from "@/components/layout/SkelLink";

export type ShopCrumb = { name: string; href?: string };

export default function ShopBreadcrumb({ crumbs }: { crumbs: ShopCrumb[] }) {
  return (
    <nav className="woocommerce-breadcrumb kg-shop-breadcrumb" aria-label="Breadcrumb">
      <div className="kg-shop-breadcrumb__wrap">
        <span className="kg-shop-breadcrumb__item"><Link href="/">Home</Link></span>
        {crumbs.map((c) => (
          <Fragment key={c.name}>
            <span className="kg-shop-breadcrumb__sep" aria-hidden="true"> →</span>
            <span className="kg-shop-breadcrumb__item">{c.href ? <Link href={c.href}>{c.name}</Link> : c.name}</span>
          </Fragment>
        ))}
      </div>
    </nav>
  );
}

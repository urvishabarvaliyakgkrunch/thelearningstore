// src/components/cart/CartShell.tsx
import type { ReactNode } from "react";
import ShopBreadcrumb from "@/components/shop/ShopBreadcrumb";

type Props = { title: string; bodyClass: string; children: ReactNode };

// Shared frame of the cart / checkout pages: breadcrumb + title + .woocommerce box
export default function CartShell({ title, bodyClass, children }: Props) {
  return (
    <div className={`woocommerce woocommerce-page ${bodyClass}`}>
      <main id="content" className="site-main page type-page hentry">
        <div className="page-content">
          <div className="kg-cart-checkout-breadcrumb-wrap">
            <ShopBreadcrumb crumbs={[{ name: title }]} />
            <header className="woocommerce-products-header page-header">
              <h1 className="woocommerce-products-header__title page-title entry-title">{title}</h1>
            </header>
          </div>
          <div className="woocommerce">{children}</div>
        </div>
      </main>
    </div>
  );
}

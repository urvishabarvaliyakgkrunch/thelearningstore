// src/components/cart/CartShell.tsx
import type { ReactNode } from "react";
import ShopBreadcrumb from "@/components/shop/ShopBreadcrumb";
import { SHELL_BOX, SHELL_CRUMB, SHELL_HEAD, SHELL_MAIN, SHELL_TITLE } from "./cartStyles";

type Props = { title: string; bodyClass: string; children: ReactNode };

// Shared frame of the cart / checkout pages: breadcrumb + title + .woocommerce box
export default function CartShell({ title, bodyClass, children }: Props) {
  return (
    <div className={`woocommerce woocommerce-page ${bodyClass}`}>
      <main id="content" className={`site-main page type-page hentry ${SHELL_MAIN}`}>
        <div className="page-content">
          <div className={`kg-cart-checkout-breadcrumb-wrap ${SHELL_CRUMB}`}>
            <ShopBreadcrumb crumbs={[{ name: title }]} />
            <header className={`woocommerce-products-header page-header ${SHELL_HEAD}`}>
              <h1 className={`woocommerce-products-header__title page-title entry-title ${SHELL_TITLE}`}>{title}</h1>
            </header>
          </div>
          <div className={`woocommerce ${SHELL_BOX}`}>{children}</div>
        </div>
      </main>
    </div>
  );
}

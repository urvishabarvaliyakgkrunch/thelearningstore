// src/app/my-account/page.tsx
import type { Metadata } from "next";
import AccountForms from "@/components/account/AccountForms";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function Page() {
  return (
    <div className="woocommerce woocommerce-page woocommerce-account">
      <main id="content" className="site-main page type-page hentry">
        <div className="page-header"><h1 className="entry-title">My account</h1></div>
        <div className="page-content">
          <div className="woocommerce">
            <AccountForms privacyHref="/privacy/" />
          </div>
        </div>
      </main>
    </div>
  );
}

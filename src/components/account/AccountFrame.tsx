// src/components/account/AccountFrame.tsx
import type { ReactNode } from "react";
import AccountNav, { type AccountTab } from "@/components/account/AccountNav";
import { getCurrentUser } from "@/lib/account/currentUser";

// Logged-in page frame: WP markup classes so the copied account CSS applies
export default async function AccountFrame({ active, title, children }: { active: AccountTab; title: string; children: ReactNode }) {
  const current = await getCurrentUser(); // same request = one WP call (React cache)
  return (
    <div className="woocommerce woocommerce-page woocommerce-account logged-in">
      <main id="content" className="site-main page type-page hentry">
        <div className="page-header"><h1 className="entry-title">{title}</h1></div>
        <div className="page-content">
          <div className="woocommerce">
            <AccountNav active={active} features={current?.user.features} />
            <div className="woocommerce-MyAccount-content">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Guest (login / lost password) frame
export function GuestFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="woocommerce woocommerce-page woocommerce-account">
      <main id="content" className="site-main page type-page hentry">
        <div className="page-header"><h1 className="entry-title">{title}</h1></div>
        <div className="page-content"><div className="woocommerce">{children}</div></div>
      </main>
    </div>
  );
}

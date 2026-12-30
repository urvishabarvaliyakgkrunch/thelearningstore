// src/components/account/AccountFrame.tsx
import type { ReactNode } from "react";
import AccountNav, { type AccountTab } from "@/components/account/AccountNav";
import { getCurrentUser } from "@/lib/account/currentUser";
import { CONTENT, CONTENT_CARD, MAIN, TITLE, WRAP } from "./accountStyles";
import { BOX } from "./guestStyles";

// Logged-in page frame: WP markup classes so the copied account CSS applies
export default async function AccountFrame({ active, title, children }: { active: AccountTab; title: string; children: ReactNode }) {
  const current = await getCurrentUser(); // same request = one WP call (React cache)
  return (
    <div className="woocommerce woocommerce-page woocommerce-account logged-in">
      <main id="content" className={`site-main page type-page hentry ${MAIN}`}>
        <div className="page-header"><h1 className={`entry-title ${TITLE}`}>{title}</h1></div>
        <div className={`page-content ${MAIN}`}>
          <div className={`woocommerce ${WRAP}`}>
            <AccountNav active={active} features={current?.user.features} />
            <div className={`woocommerce-MyAccount-content ${CONTENT}${active === "dashboard" ? "" : ` ${CONTENT_CARD}`}`}>{children}</div>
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
      <main id="content" className={`site-main page type-page hentry ${MAIN}`}>
        <div className="page-header"><h1 className={`entry-title ${TITLE}`}>{title}</h1></div>
        <div className={`page-content ${MAIN}`}><div className={`woocommerce ${BOX}`}>{children}</div></div>
      </main>
    </div>
  );
}

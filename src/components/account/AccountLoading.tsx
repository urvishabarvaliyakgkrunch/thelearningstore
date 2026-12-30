// src/components/account/AccountLoading.tsx
"use client";

import { SK } from "@/components/ui/skeletonStyles";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import AccountNav, { type AccountTab } from "@/components/account/AccountNav";
import { AccountSkeleton } from "@/components/skeletons/CartSkeletons";
import Skeleton from "@/components/ui/Skeleton";
import { CONTENT, CONTENT_CARD, MAIN, TITLE, WRAP } from "./accountStyles";

const subscribe = () => () => {};
const loggedIn = () => document.cookie.split("; ").includes("tls_logged_in=1");

const TITLES: Record<AccountTab, string> = {
  dashboard: "My account",
  orders: "Orders",
  downloads: "Downloads",
  "edit-address": "Addresses",
  "edit-account": "Account details",
  wishlist: "Wishlist",
};

function tabOf(path: string): AccountTab {
  const seg = path.replace(/^\/my-account\/?/, "").split("/")[0];
  if (seg === "view-order") return "orders";
  return seg in TITLES ? (seg as AccountTab) : "dashboard";
}

// While an account page loads: a logged-in visitor keeps the left tabs on screen and only the right side shows the skeleton.
// A guest (login form) gets the old full skeleton. The flag cookie is the same one the header uses.
export default function AccountLoading() {
  const isIn = useSyncExternalStore(subscribe, loggedIn, () => false);
  const path = usePathname();
  if (!isIn) return <AccountSkeleton />;
  const tab = tabOf(path);
  return (
    <div className="woocommerce woocommerce-page woocommerce-account logged-in">
      <main id="content" className={`site-main page type-page hentry ${MAIN}`}>
        <div className="page-header"><h1 className={`entry-title ${TITLE}`}>{TITLES[tab]}</h1></div>
        <div className={`page-content ${MAIN}`}>
          <div className={`woocommerce ${WRAP}`}>
            <AccountNav active={tab} />
            <div className={`woocommerce-MyAccount-content ${CONTENT}${tab === "dashboard" ? "" : ` ${CONTENT_CARD}`}`} role="status" aria-label="Loading your account">
              <Skeleton style={{ height: 24, width: "45%", marginBottom: 14 }} />
              {[0, 1, 2].map((i) => <Skeleton key={i} style={{ height: 46, marginBottom: 10 }} />)}
              <Skeleton className={SK.btn} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

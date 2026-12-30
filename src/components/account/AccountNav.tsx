// src/components/account/AccountNav.tsx
import Link from "@/components/layout/SkelLink";
import LogoutButton from "./LogoutButton";
import { NAV, NAV_ITEM, NAV_LIST, navLink } from "./accountStyles";

export type AccountTab = "dashboard" | "orders" | "downloads" | "edit-address" | "edit-account" | "wishlist";
export type AccountFeatures = { downloads: boolean };
const items: { key: AccountTab; label: string; href: string }[] = [
  { key: "dashboard", label: "Dashboard", href: "/my-account/" },
  { key: "orders", label: "Orders", href: "/my-account/orders/" },
  { key: "downloads", label: "Downloads", href: "/my-account/downloads/" },
  { key: "edit-address", label: "Addresses", href: "/my-account/edit-address/" },
  { key: "edit-account", label: "Account details", href: "/my-account/edit-account/" },
];

// Same menu as the WP account: all tabs, then Wishlist, then Log out
export default function AccountNav({ active, features }: { active: AccountTab; features?: AccountFeatures }) {
  void features; // WP shows Downloads in the menu for everyone, so do we
  const shown = items;
  return (
    <nav className={`woocommerce-MyAccount-navigation ${NAV}`} aria-label="Account pages">
      <ul className={NAV_LIST}>
        {shown.map((i) => (
          <li key={i.key} className={`woocommerce-MyAccount-navigation-link woocommerce-MyAccount-navigation-link--${i.key}${i.key === active ? " is-active" : ""} ${NAV_ITEM}`}>
            <Link className={navLink(i.key === active)} href={i.href} aria-current={i.key === active ? "page" : undefined}>{i.label}</Link>
          </li>
        ))}
        <li className={`woocommerce-MyAccount-navigation-link woocommerce-MyAccount-navigation-link--wishlist${active === "wishlist" ? " is-active" : ""} ${NAV_ITEM}`}>
          <Link className={navLink(active === "wishlist")} href="/my-account/wishlist/" aria-current={active === "wishlist" ? "page" : undefined}>Wishlist</Link>
        </li>
        <li className={`woocommerce-MyAccount-navigation-link woocommerce-MyAccount-navigation-link--customer-logout ${NAV_ITEM}`}>
          <LogoutButton />
        </li>
      </ul>
    </nav>
  );
}

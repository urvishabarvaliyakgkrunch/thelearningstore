// src/components/account/LogoutButton.tsx
"use client";

import { logoutAction } from "@/app/actions/account";
import { flushWishlist } from "@/components/lists/WishlistSync";
import { forgetCart } from "@/store/cartStore";
import { LOGOUT } from "./accountStyles";

// The logout redirect goes back to /my-account/ (often the same address), so the header mini cart would keep the customer's
// items: the cart is forgotten in this tab (and the other tabs) the moment the button is pressed, then the server logs out.
export default function LogoutButton() {
  return (
    <form action={logoutAction} onSubmit={() => {
      void flushWishlist(true); // a heart clicked a moment ago still reaches WP
      forgetCart();
    }}>
      <button type="submit" className={`kg-logout-btn ${LOGOUT}`}>Log out</button>
    </form>
  );
}

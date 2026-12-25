// src/lib/cartSnapshot.ts
// Browser: the last cart of this tab, shown at once while the live one loads (the cart page no longer waits on a slow WordPress).
import type { Cart } from "@/types/cart";

// sessionStorage = this tab only, gone when the tab closes
const KEY = "tls_cart_snapshot";

export function readSavedCart(): Cart | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Cart) : null;
  } catch {
    return null;
  }
}

export function saveCart(cart: Cart) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // storage full or blocked: the cart still works, just no instant first paint
  }
}

// Logout: the next visitor of this tab must not see the old cart
export function clearSavedCart() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing was saved
  }
}

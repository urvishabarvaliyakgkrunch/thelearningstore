// src/lib/cartSnapshot.ts
// Browser: the last cart of this tab, shown at once while the live one loads (the cart page no longer waits on a slow WordPress).
import type { Cart } from "@/types/cart";

// sessionStorage = this tab only, gone when the tab closes
const KEY = "tls_cart_snapshot";

// at = when WordPress last answered with this cart (ms); an old snapshot without it counts as old
export function readSavedCart(): { cart: Cart; at: number } | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Cart & { cart?: Cart; at?: number };
    return data.cart ? { cart: data.cart, at: Number(data.at) || 0 } : { cart: data, at: 0 };
  } catch {
    return null;
  }
}

export function saveCart(cart: Cart) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ cart, at: Date.now() }));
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

// src/store/cartStore.ts
// Tiny external store (no library): one cart for the whole page, shared by header, cards and cart page.
import * as api from "@/lib/cartApi";
import type { Cart } from "@/types/cart";

export type CartState = { cart: Cart; ready: boolean; busy: boolean; error: string | null };

let state: CartState = { cart: api.emptyCart, ready: false, busy: false, error: null };
const listeners = new Set<() => void>();

const set = (patch: Partial<CartState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getState = () => state;
// Must be the same object every call (React compares by reference)
const serverState: CartState = { cart: api.emptyCart, ready: false, busy: false, error: null };
export const getServerState = () => serverState;

async function run(job: () => Promise<Cart>) {
  set({ busy: true, error: null });
  try {
    set({ cart: await job(), ready: true, busy: false });
  } catch (e) {
    set({ busy: false, ready: true, error: e instanceof Error ? e.message : "Cart error" });
  }
}

export const loadCart = () => run(api.fetchCart);
export const addToCart = (id: number, qty = 1) => run(() => api.addItem(id, qty));
export const setQuantity = (key: string, qty: number) => run(() => (qty <= 0 ? api.removeItem(key) : api.updateItem(key, qty)));
export const removeFromCart = (key: string) => run(() => api.removeItem(key));
export const addCoupon = (code: string) => run(() => api.applyCoupon(code));
export const dropCoupon = (code: string) => run(() => api.removeCoupon(code));

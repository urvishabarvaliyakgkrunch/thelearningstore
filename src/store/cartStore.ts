// src/store/cartStore.ts
// Tiny external store (no library): one cart for the whole page, shared by header, cards and cart page.
import * as api from "@/lib/cartApi";
import { clearSavedCart, readSavedCart, saveCart } from "@/lib/cartSnapshot";
import type { Cart, StoreAddressInput } from "@/types/cart";
import type { VariationPick } from "@/types/shop";

// notice = product just added (drives the top-right "added to cart" popup); seq changes on every add, so a repeat add shows again
export type CartNotice = { seq: number; name: string; path: string; image: string | null };
// addingKey = which button is waiting for "add to cart" (product id as text, or "variations"): only that button shows a spinner
// addError = an add to cart that WooCommerce refused (e.g. not enough stock): shown top-right where the visitor clicked, not only on the cart page
export type AddError = { seq: number; message: string };
export type CartState = { cart: Cart; ready: boolean; busy: boolean; addingKey: string | null; notice: CartNotice | null; addError: AddError | null; error: string | null };

let state: CartState = { cart: api.emptyCart, ready: false, busy: false, addingKey: null, notice: null, addError: null, error: null };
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
const serverState: CartState = { cart: api.emptyCart, ready: false, busy: false, addingKey: null, notice: null, addError: null, error: null };
export const getServerState = () => serverState;

let noticeSeq = 0;

// A new guest cart gets WooCommerce's default customer location = the store base location, which is still the WooCommerce
// factory value US:CA here (the shop is in Ireland): the cart page said "Shipping to California, United States" and priced
// shipping for it, while the checkout form starts at Ireland. Exactly that untouched default (US / CA, no city, no
// postcode) is replaced by Ireland, once per page load; an address the visitor typed is never touched.
const BLANK: StoreAddressInput = { first_name: "", last_name: "", company: "", address_1: "", address_2: "", city: "", state: "", postcode: "", country: "IE", phone: "" };
let defaultAddressTried = false;
async function irishDefault(cart: Cart): Promise<Cart> {
  const t = cart.shipTo;
  if (defaultAddressTried || !cart.items.length || !cart.needsShipping || t.country !== "US" || t.state !== "CA" || t.city || t.postcode) return cart;
  defaultAddressTried = true;
  try {
    return await api.updateCustomer(null, BLANK);
  } catch {
    return cart; // keep the cart as it was
  }
}

// A change in this tab (add / remove / quantity) hands the NEW CART to the other tabs of this browser (CartSync listens), so they
// need no WP call. It was only a "changed" ping and every tab then read the cart itself: one add with 7 tabs open = 7 more calls.
// Sent: changes, and a plain cart read that differs from this tab's copy; never a received cart, so two tabs can not answer each other forever.
// Opened on first use, in the browser only. null = old browser without it: that tab reads the cart when its copy is old.
let channel: BroadcastChannel | null | undefined;
export const cartChannel = () => (channel ??= typeof window !== "undefined" && "BroadcastChannel" in window ? new BroadcastChannel("tls_cart") : null);

// The cart another tab just got from WordPress. false = this tab is in the middle of its own call, so it was not used
export function receiveCart(cart: Cart): boolean {
  if (state.busy) return false;
  saveCart(cart);
  set({ cart, ready: true, error: null });
  return true;
}

// Logout: the customer's cart must leave THIS tab at once (the logout redirect stays on /my-account/, so nothing else notices it)
// and the other open tabs too. No WP call: a logged-out visitor without a cart token has an empty cart.
export function forgetCart() {
  api.clearCartToken();
  clearSavedCart();
  set({ cart: api.emptyCart, ready: true, busy: false, addingKey: null, notice: null, addError: null, error: null });
  cartChannel()?.postMessage(api.emptyCart);
}

// add = { key, id }: key marks the waiting button, id is the product to show in the popup once it is in the cart
async function run(job: () => Promise<Cart>, add?: { key: string; id: number }) {
  set({ busy: true, addingKey: add?.key ?? null, error: null, ...(add ? { addError: null } : {}) });
  try {
    const cart = await irishDefault(await job());
    saveCart(cart);
    // A change is always handed on. A plain read (cart page open, tab shown again) only when WordPress answered something other than
    // this tab had (changed in WP / another device): the other tabs then use it instead of their older copy. Same cart = no message.
    if (job !== api.fetchCart || JSON.stringify(cart) !== JSON.stringify(state.cart)) cartChannel()?.postMessage(cart);
    const item = add ? cart.items.find((i) => i.id === add.id) : undefined;
    set({ cart, ready: true, busy: false, addingKey: null, ...(item ? { notice: { seq: ++noticeSeq, name: item.name, path: item.path, image: item.image } } : {}) });
    return true;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Cart error";
    // a batch where only some items went in: the cart DID change, keep it (and tell the other tabs), show why the rest was refused
    const partial = e instanceof api.CartError ? e.cart : undefined;
    if (partial) {
      saveCart(partial);
      cartChannel()?.postMessage(partial);
    }
    set({ busy: false, addingKey: null, ready: true, error: message, ...(partial ? { cart: partial } : {}), ...(add ? { addError: { seq: ++noticeSeq, message } } : {}) });
    return false;
  }
}

export const addVariations = (picks: VariationPick[]) => run(() => api.addItems(picks), { key: "variations", id: picks[picks.length - 1].id });
// The last cart of this tab shows at once (cart page, header), the live one replaces it when WordPress answers
// One cart read at a time: two callers in the same moment (React Strict Mode, header + page) share the same request
// Fewer WP calls (host 429s): a full page load on a normal page uses this tab's cart from the last 5 minutes as it is (every
// add / change in this tab writes it). The cart and checkout pages, login / logout, "Try again" and an older snapshot ask WordPress.
export const SNAPSHOT_FRESH_MS = 5 * 60 * 1000;
export const needsLiveCart = () => /^\/(cart|checkout)(\/|$)/.test(window.location.pathname);
let loading: Promise<unknown> | null = null;
export const loadCart = (live = false) => {
  if (loading) return loading;
  const saved = state.ready ? null : readSavedCart();
  if (saved) {
    set({ cart: saved.cart, ready: true });
    if (!live && !needsLiveCart() && Date.now() - saved.at < SNAPSHOT_FRESH_MS) return Promise.resolve();
  }
  const p = run(api.fetchCart);
  loading = p;
  const done = () => { if (loading === p) loading = null; };
  p.then(done, done);
  return p;
};
export const addToCart = (id: number, qty = 1) => run(() => api.addItem(id, qty), { key: String(id), id });
export const hideNotice = () => set({ notice: null, addError: null });
export const setQuantity = (key: string, qty: number) => run(() => (qty <= 0 ? api.removeItem(key) : api.updateItem(key, qty)));
export const removeFromCart = (key: string) => run(() => api.removeItem(key));
export const addCoupon = (code: string) => run(() => api.applyCoupon(code));
export const dropCoupon = (code: string) => run(() => api.removeCoupon(code));
export const addVoucher = (code: string) => run(() => api.applyVoucher(code));
export const dropVoucher = () => run(api.removeVoucher);
export const emptyCart = () => run(api.clearCart);
export const saveCustomer = (b: StoreAddressInput | null, sh: StoreAddressInput) => run(() => api.updateCustomer(b, sh));
export const chooseShipping = (rateId: string, pkg: number) => run(() => api.selectShippingRate(rateId, pkg));

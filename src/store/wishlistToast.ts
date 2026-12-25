// src/store/wishlistToast.ts
// "... has been added to Wishlist." card (top right, like the WP shop). One card in the layout, any heart button can show it.
export type WishlistToast = { seq: number; name: string; image: string | null };
let toast: WishlistToast | null = null;
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const wishlistToast = {
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => toast,
  getServer: () => null,
  show: (name: string, image: string | null) => {
    toast = { seq: ++seq, name, image };
    emit();
  },
  hide: () => {
    toast = null;
    emit();
  },
};

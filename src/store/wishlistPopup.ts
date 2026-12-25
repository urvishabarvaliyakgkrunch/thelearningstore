// src/store/wishlistPopup.ts
// Open / closed state of the wishlist login popup (one popup in the layout, any heart button can open it)
let open = false;
const listeners = new Set<() => void>();
const set = (v: boolean) => {
  open = v;
  listeners.forEach((l) => l());
};

export const wishlistPopup = {
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => open,
  getServer: () => false,
  show: () => set(true),
  hide: () => set(false),
};

// src/store/compareButtons.ts
// How many Compare buttons are on the screen right now. The compare dock shows only while there is at least one,
// so it appears on home / shop / category / brand / search / product pages and not on cart, blog, contact ...
let count = 0;
const listeners = new Set<() => void>();

export const compareButtons = {
  // a CompareButton calls this when it mounts; the returned function when it unmounts
  register() {
    count++;
    listeners.forEach((l) => l());
    return () => {
      count--;
      listeners.forEach((l) => l());
    };
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  count: () => count,
};

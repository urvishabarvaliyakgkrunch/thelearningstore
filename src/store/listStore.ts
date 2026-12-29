// src/store/listStore.ts
// Small localStorage lists of product ids (wishlist, compare). One store per key, shared by every button.
// otherTab = the list was changed in another tab of this browser (that tab saves it, see WishlistSync)
type Listener = (otherTab?: boolean) => void;
export type ListStore = {
  subscribe: (l: Listener) => () => void;
  get: () => number[];
  getServer: () => number[];
  toggle: (id: number) => void;
  remove: (id: number) => void;
  set: (ids: number[]) => void;
  has: (id: number) => boolean;
};

const EMPTY: number[] = [];

export function createListStore(key: string, max: number): ListStore {
  const listeners = new Set<Listener>();
  let raw: string | null = null;
  let cache: number[] = EMPTY;

  // Same array object until the stored text changes (React compares by reference)
  const read = () => {
    const now = typeof window === "undefined" ? null : localStorage.getItem(key);
    if (now !== raw) {
      raw = now;
      try {
        const parsed: unknown = now ? JSON.parse(now) : [];
        cache = Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === "number") : EMPTY;
      } catch {
        cache = EMPTY;
      }
    }
    return cache;
  };
  const write = (ids: number[]) => {
    localStorage.setItem(key, JSON.stringify(ids));
    listeners.forEach((l) => l());
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => e.key === key && listeners.forEach((l) => l(true)));
  }

  return {
    subscribe: (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get: read,
    getServer: () => EMPTY,
    has: (id) => read().includes(id),
    remove: (id) => write(read().filter((x) => x !== id)),
    set: (ids) => write(ids.slice(-max)),
    toggle: (id) => {
      const ids = read();
      if (ids.includes(id)) write(ids.filter((x) => x !== id));
      else write([...ids, id].slice(-max));
    },
  };
}

export const wishlistStore = createListStore("tls_wishlist", 100);
export const compareStore = createListStore("tls_compare", 4);

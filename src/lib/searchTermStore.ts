// src/lib/searchTermStore.ts
// The word of the search page that is on screen, for the header search box (like WP, the header box shows it).
// The results page sets it (SearchBoxForm); the header reads it. A search from the results page changes only ?s=, which the
// header (in the layout) would not notice otherwise. Browser only.
let term = "";
const listeners = new Set<() => void>();

export function showSearchTerm(next: string) {
  if (next === term) return;
  term = next;
  listeners.forEach((l) => l());
}

export const getSearchTerm = () => term;
export const subscribeSearchTerm = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

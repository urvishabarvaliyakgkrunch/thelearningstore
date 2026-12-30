// src/lib/pathnameStore.ts
// The current page path for components that sit in the layout (header search box). usePathname() itself on a page with a dynamic
// address ([...path]) must be inside <Suspense>, or `next build` fails (blocking-prerender-client-hook): PathnameSync (in a Suspense)
// writes it here, the header search box reads it. "" on the server and before the first read.
let path = "";
const listeners = new Set<() => void>();

export function setPathname(next: string) {
  if (next === path) return;
  path = next;
  listeners.forEach((l) => l());
}

export const getPathname = () => path;
export const subscribePathname = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

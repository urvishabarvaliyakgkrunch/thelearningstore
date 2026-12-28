// src/hooks/useHydrated.ts
"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
// false in the server HTML and until React has taken over the page; then true. A submit button disabled until then can never
// do a native form submit (page reload with ?quantity=1, nothing added) on a slow phone.
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

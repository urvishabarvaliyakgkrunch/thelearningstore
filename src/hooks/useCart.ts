// src/hooks/useCart.ts
"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getServerState, getState, loadCart, subscribe } from "@/store/cartStore";

// Cart state for any client component; the first user loads it from WordPress
export function useCart() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);
  useEffect(() => {
    if (!getState().ready && !getState().busy) loadCart();
  }, []);
  return state;
}

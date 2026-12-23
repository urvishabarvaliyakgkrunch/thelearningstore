// src/store/quickViewStore.ts
// Which product the quick view modal shows (null = closed)
import type { QuickViewData } from "@/types/shop";

let current: QuickViewData | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getCurrent = () => current;
export const getServerCurrent = () => null;

export function openQuickView(data: QuickViewData) {
  current = data;
  emit();
}
export function closeQuickView() {
  current = null;
  emit();
}

// src/components/layout/MobileCartBadge.tsx
"use client";

import { useCart } from "@/hooks/useCart";

export default function MobileCartBadge() {
  const { cart } = useCart();
  return <span className="kg-cart__badge">{cart.count}</span>;
}

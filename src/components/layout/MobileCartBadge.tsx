// src/components/layout/MobileCartBadge.tsx
"use client";

import { useCart } from "@/hooks/useCart";

export default function MobileCartBadge() {
  const { cart } = useCart();
  return <span className="absolute top-[-7px] right-[-6px] inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-[50px] border-2 border-tls-blue bg-tls-orange px-1 py-0 text-[10px] leading-none font-normal text-white">{cart.count}</span>;
}

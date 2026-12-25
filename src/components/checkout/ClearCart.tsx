// src/components/checkout/ClearCart.tsx
"use client";

import { useEffect } from "react";
import { emptyCart } from "@/store/cartStore";

// The order is placed: empty the browser's cart (WooCommerce only does it for Invoice to School; Viva pays on another site)
export default function ClearCart() {
  useEffect(() => {
    emptyCart();
  }, []);
  return null;
}

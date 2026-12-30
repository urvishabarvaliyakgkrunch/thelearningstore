// src/components/checkout/ClearCart.tsx
"use client";

import { useEffect } from "react";
import { emptyCart } from "@/store/cartStore";

// The order is placed: empty the browser's cart (WooCommerce only does it for Invoice to School; Viva pays on another site)
export default function ClearCart() {
  useEffect(() => {
    // Once per order: a reload of this page was 2 more WP calls, and emptied a cart started after the order
    const key = `tls_cleared_${window.location.pathname}`;
    if (sessionStorage.getItem(key)) return;
    emptyCart().then((ok) => {
      if (ok) sessionStorage.setItem(key, "1");
    });
  }, []);
  return null;
}

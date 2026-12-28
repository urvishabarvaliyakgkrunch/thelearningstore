// src/components/cart/EmptyCart.tsx
import Link from "@/components/layout/SkelLink";

export default function EmptyCart() {
  return (
    <>
      <div className="wc-empty-cart-message">
        <div className="cart-empty woocommerce-info" role="status">Your cart is currently empty.</div>
      </div>
      <p className="return-to-shop"><Link className="button wc-backward" href="/shop/">Return to shop</Link></p>
    </>
  );
}

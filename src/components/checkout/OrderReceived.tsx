// src/components/checkout/OrderReceived.tsx
import Link from "@/components/layout/SkelLink";
import { orderDate } from "@/components/account/OrdersTable";
import type { OrderFull } from "@/types/account";
import { decode } from "@/lib/html";
import OrderAddresses from "@/components/account/OrderAddresses";
import ClearCart from "./ClearCart";

type Order = OrderFull & { instructions: string; email: string };
// Statuses that mean "placed" (a Viva payment may still be "pending" for a moment: the webhook is late)
const PLACED = ["processing", "completed", "on-hold", "invoice-school"];

export default function OrderReceived({ order: o }: { order: Order }) {
  const placed = PLACED.includes(o.status);
  const failed = ["failed", "cancelled"].includes(o.status);
  return (
    <div className="woocommerce-order">
      {placed ? <ClearCart /> : null}
      {failed ? (
        <p className="woocommerce-notice woocommerce-notice--error woocommerce-thankyou-order-failed">Unfortunately your order cannot be processed. Please <Link href="/checkout/">try again</Link>.</p>
      ) : (
        <p className="woocommerce-notice woocommerce-notice--success woocommerce-thankyou-order-received">
          {placed ? "Thank you. Your order has been received." : "Thank you. We are confirming your payment; this page shows the final status in a moment. Refresh it if it does not change."}
        </p>
      )}
      <ul className="woocommerce-order-overview woocommerce-thankyou-order-details order_details">
        <li className="woocommerce-order-overview__order order">Order number: <strong>{o.number}</strong></li>
        <li className="woocommerce-order-overview__date date">Date: <strong>{orderDate(o.date)}</strong></li>
        <li className="woocommerce-order-overview__email email">Email: <strong>{o.email}</strong></li>
        <li className="woocommerce-order-overview__total total">Total: <strong>{o.total}</strong></li>
        <li className="woocommerce-order-overview__payment-method method">Payment method: <strong>{o.payment_method}</strong></li>
      </ul>
      {o.instructions ? <p>{o.instructions}</p> : null}
      <section className="woocommerce-order-details">
        <h2 className="woocommerce-order-details__title">Order details</h2>
        <table className="woocommerce-table woocommerce-table--order-details shop_table order_details">
          <thead><tr><th className="product-name">Product</th><th className="product-total">Total</th></tr></thead>
          <tbody>
            {o.items.map((i, n) => (
              <tr key={n} className="woocommerce-table__line-item order_item">
                <td className="woocommerce-table__product-name product-name">{i.slug ? <Link href={`/product/${i.slug}/`}>{decode(i.name)}</Link> : decode(i.name)} <strong>× {i.qty}</strong></td>
                <td className="woocommerce-table__product-total product-total">{i.total}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>{o.totals.map((t) => <tr key={t.label}><th scope="row">{t.label}:</th><td>{t.value}</td></tr>)}</tfoot>
        </table>
      </section>
      <OrderAddresses billing={o.billing} shipping={o.shipping} />
    </div>
  );
}

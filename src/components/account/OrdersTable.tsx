// src/components/account/OrdersTable.tsx
import Link from "@/components/layout/SkelLink";
import type { OrderRow } from "@/types/account";

export const orderDate = (iso: string) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });

export default function OrdersTable({ orders }: { orders: OrderRow[] }) {
  return (
    <table className="woocommerce-orders-table woocommerce-MyAccount-orders shop_table shop_table_responsive my_account_orders account-orders-table">
      <thead>
        <tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th>Actions</th></tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id} className={`woocommerce-orders-table__row order status-${o.status}`}>
            <td data-title="Order"><Link href={`/my-account/view-order/${o.id}/`}>#{o.number}</Link></td>
            <td data-title="Date"><time dateTime={o.date}>{orderDate(o.date)}</time></td>
            <td data-title="Status">{o.status_label}</td>
            <td data-title="Total">{o.total} for {o.item_count} item{o.item_count === 1 ? "" : "s"}</td>
            <td data-title="Actions"><Link href={`/my-account/view-order/${o.id}/`} className="woocommerce-button button view">View</Link></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

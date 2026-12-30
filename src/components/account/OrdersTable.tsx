// src/components/account/OrdersTable.tsx
import Link from "@/components/layout/SkelLink";
import type { OrderRow } from "@/types/account";
import { BTN, LINK, TABLE, TD, TH } from "./accountStyles";

export const orderDate = (iso: string) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });

export default function OrdersTable({ orders }: { orders: OrderRow[] }) {
  return (
    <table className={`woocommerce-orders-table woocommerce-MyAccount-orders shop_table shop_table_responsive my_account_orders account-orders-table ${TABLE}`}>
      <thead>
        <tr><th className={TH}>Order</th><th className={TH}>Date</th><th className={TH}>Status</th><th className={TH}>Total</th><th className={TH}>Actions</th></tr>
      </thead>
      <tbody>
        {orders.map((o, n) => (
          <tr key={o.id} className={`woocommerce-orders-table__row order status-${o.status}`}>
            <td className={`${TD}${n === 0 ? " max-767:border-t-0" : ""}`} data-title="Order"><Link className={LINK} href={`/my-account/view-order/${o.id}/`}>#{o.number}</Link></td>
            <td className={TD} data-title="Date"><time dateTime={o.date}>{orderDate(o.date)}</time></td>
            <td className={TD} data-title="Status">{o.status_label}</td>
            <td className={TD} data-title="Total">{o.total} for {o.item_count} item{o.item_count === 1 ? "" : "s"}</td>
            <td className={TD} data-title="Actions"><Link href={`/my-account/view-order/${o.id}/`} className={`woocommerce-button button view ${BTN}`}>View</Link></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

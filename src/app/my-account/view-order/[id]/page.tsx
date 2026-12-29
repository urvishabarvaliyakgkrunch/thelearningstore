// src/app/my-account/view-order/[id]/page.tsx
import type { Metadata } from "next";
import Link from "@/components/layout/SkelLink";
import { notFound } from "next/navigation";
import AccountFrame from "@/components/account/AccountFrame";
import { orderDate } from "@/components/account/OrdersTable";
import { decode } from "@/lib/html";
import { checkSession, requireUser } from "@/lib/account/currentUser";
import { accountCall } from "@/lib/account/wpAccount";
import OrderAddresses from "@/components/account/OrderAddresses";
import type { OrderFull } from "@/types/account";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

export default async function Page({ params }: PageProps<"/my-account/view-order/[id]">) {
  const { token } = await requireUser();
  const res = await accountCall<OrderFull>(`/orders/${Number((await params).id) || 0}`, { token });
  checkSession(res); // WP refused the token: log out + login form
  if (!res.ok) {
    if (res.status === 404) notFound();
    return <AccountFrame active="orders" title="Order"><ul className="woocommerce-error"><li>{res.error}</li></ul></AccountFrame>;
  }
  const o = res.data;
  return (
    <AccountFrame active="orders" title={`Order #${o.number}`}>
      <p>Order <mark className="order-number">#{o.number}</mark> was placed on <mark className="order-date">{orderDate(o.date)}</mark> and is currently <mark className="order-status">{o.status_label}</mark>.</p>
      <section className="woocommerce-order-details">
        <h2 className="woocommerce-order-details__title">Order details</h2>
        <table className="woocommerce-table woocommerce-table--order-details shop_table order_details">
          <thead><tr><th>Product</th><th>Total</th></tr></thead>
          <tbody>
            {o.items.map((i, n) => (
              <tr key={n} className="woocommerce-table__line-item order_item">
                <td>{i.slug ? <Link href={`/product/${i.slug}/`}>{decode(i.name)}</Link> : decode(i.name)} <strong>× {i.qty}</strong></td>
                <td>{i.total}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>{o.totals.map((t) => <tr key={t.label}><th scope="row">{t.label}:</th><td>{t.value}</td></tr>)}</tfoot>
        </table>
      </section>
      <OrderAddresses billing={o.billing} shipping={o.shipping} />
    </AccountFrame>
  );
}

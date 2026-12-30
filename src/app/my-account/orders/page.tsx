// src/app/my-account/orders/page.tsx
import type { Metadata } from "next";
import Link from "@/components/layout/SkelLink";
import AccountFrame from "@/components/account/AccountFrame";
import VerifyEmailBox from "@/components/account/VerifyEmailBox";
import Notice from "@/components/account/Notice";
import { BTN } from "@/components/account/accountStyles";
import OrdersTable from "@/components/account/OrdersTable";
import { checkSession, requireUser } from "@/lib/account/currentUser";
import { accountCall } from "@/lib/account/wpAccount";
import type { OrderRow } from "@/types/account";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Orders", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: PageProps<"/my-account/orders">) {
  const { token } = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  // Link from the confirmation email: confirm now, then show the result
  const link = typeof sp.verify_email === "string" ? sp.verify_email : "";
  const confirmed = link ? await accountCall<{ linked: number }>("/verify-email/confirm", { method: "POST", token, body: { token: link } }) : null;
  const verified = await accountCall<{ verified: boolean }>("/verify-email", { token });
  const needsVerify = verified.ok && !verified.data.verified;
  const res = await accountCall<{ orders: OrderRow[]; pages: number }>(`/orders?page=${page}`, { token });
  checkSession(verified);
  checkSession(res); // WP refused the token: log out + login form, not an empty table under an error
  const data = res.ok ? res.data : { orders: [], pages: 0 };
  return (
    <AccountFrame active="orders" title="Orders">
      {confirmed ? <Notice state={confirmed.ok ? { ok: "Your email address is confirmed. Past orders are now linked to your account." } : { error: confirmed.error }} /> : null}
      {needsVerify ? <VerifyEmailBox /> : null}
      {!res.ok ? <ul className="woocommerce-error"><li>{res.error}</li></ul> : null}
      {res.ok && data.orders.length === 0 ? (
        <div className="woocommerce-Message woocommerce-Message--info woocommerce-info">
          No order has been made yet. <Link className={`woocommerce-Button button ${BTN}`} href="/shop/">Browse products</Link>
        </div>
      ) : <OrdersTable orders={data.orders} />}
      {data.pages > 1 ? (
        <div className="woocommerce-pagination woocommerce-pagination--without-numbers woocommerce-Pagination">
          {page > 1 ? <Link className={`woocommerce-button woocommerce-button--previous button ${BTN}`} href={`/my-account/orders/?page=${page - 1}`}>Previous</Link> : null}
          {page < data.pages ? <Link className={`woocommerce-button woocommerce-button--next button ${BTN}`} href={`/my-account/orders/?page=${page + 1}`}>Next</Link> : null}
        </div>
      ) : null}
    </AccountFrame>
  );
}

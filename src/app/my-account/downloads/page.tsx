// src/app/my-account/downloads/page.tsx
import type { Metadata } from "next";
import Link from "@/components/layout/SkelLink";
import { BTN, TABLE, TD, TH } from "@/components/account/accountStyles";
import AccountFrame from "@/components/account/AccountFrame";
import { checkSession, requireUser } from "@/lib/account/currentUser";
import { accountCall } from "@/lib/account/wpAccount";
import { decode } from "@/lib/html";
import type { DownloadRow } from "@/types/account";

// Per-user data: this page may block on navigation (Next instant validation off)
export const instant = false;

export const metadata: Metadata = { title: "Downloads", robots: { index: false, follow: false } };

export default async function Page() {
  const { token } = await requireUser();
  const res = await accountCall<{ downloads: DownloadRow[] }>("/downloads", { token });
  checkSession(res); // WP refused the token: log out + login form
  const rows = res.ok ? res.data.downloads : [];
  return (
    <AccountFrame active="downloads" title="Downloads">
      {!res.ok ? <ul className="woocommerce-error"><li>{res.error}</li></ul> : null}
      {res.ok && rows.length === 0 ? (
        <div className="woocommerce-Message woocommerce-Message--info woocommerce-info">
          No downloads available yet. <Link className={`woocommerce-Button button ${BTN}`} href="/shop/">Browse products</Link>
        </div>
      ) : null}
      {rows.length > 0 ? (
        <table className={`woocommerce-table woocommerce-table--order-downloads shop_table shop_table_responsive order_details ${TABLE}`}>
          <thead><tr><th className={TH}>Product</th><th className={TH}>Downloads remaining</th><th className={TH}>Expires</th><th className={TH}>Download</th></tr></thead>
          <tbody>
            {rows.map((r, n) => (
              <tr key={`${r.order_id}-${n}`}>
                <td className={TD} data-title="Product">{decode(r.product_name)}</td>
                <td className={TD} data-title="Downloads remaining">{r.remaining}</td>
                <td className={TD} data-title="Expires">{r.expires}</td>
                {/* WooCommerce download link on WP (it checks the key and counts the download) */}
                <td className={TD} data-title="Download"><a href={r.url} className={`woocommerce-MyAccount-downloads-file button alt ${BTN}`}>{decode(r.download_name)}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </AccountFrame>
  );
}

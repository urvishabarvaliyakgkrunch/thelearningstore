// src/components/lists/WishlistPage.tsx
"use client";

import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { useEffect, useState } from "react";
import { isLoggedIn } from "@/lib/loggedIn";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { useList, useListProducts } from "@/hooks/useList";
import { euro } from "@/lib/html";
import { wpImageOr } from "@/lib/wpUrl";
import { wishlistStore } from "@/store/listStore";
import WishlistAccountTable from "./WishlistAccountTable";
import { refreshWishlist } from "./WishlistSync";

// /wishlist/ : table of the saved products (list lives in this browser)
export default function WishlistPage({ account = false }: { account?: boolean }) {
  const ids = useList(wishlistStore);
  const { products, loading } = useListProducts(ids);
  const [auth, setAuth] = useState<boolean | null>(null); // null until the browser is known (no server/browser mismatch)
  const [fresh, setFresh] = useState(false); // the list was read from WP just now (a logged-in customer sees WP's list, not an old copy)
  useEffect(() => {
    const on = isLoggedIn();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value (no server / browser mismatch)
    setAuth(on);
    if (on) void refreshWishlist(false).finally(() => setFresh(true));
  }, []);

  if (auth === null || (auth && !fresh && ids.length === 0)) return <div className="woosw-list" role="status" aria-label="Loading wishlist" style={{ minHeight: 200 }} />;
  if (!auth) return <div className="woosw-list"><div className="tls-wishlist-login">Please <Link href="/my-account/">log in</Link> to use Wishlist!</div></div>;
  if (ids.length === 0) {
    return <div className="woosw-list"><div className="tls-wishlist-login">There are no products on the Wishlist!</div></div>;
  }
  if (loading && products.length === 0) return <div className="woosw-list" role="status" aria-label="Loading wishlist" style={{ minHeight: 200 }} />;

  if (account) return <WishlistAccountTable products={products} />;
  return (
    <div className="woosw-list">
      <table className="woosw-items">
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className={`woosw-item woosw-item-${p.id}`} data-id={p.id}>
              <td className="woosw-item--remove"><span role="button" tabIndex={0} aria-label={`Remove ${p.name}`} onClick={() => wishlistStore.remove(p.id)} /></td>
              <td className="woosw-item--image">
                <Link href={p.path}><Image src={wpImageOr(p.image)} alt={p.name} width={100} height={100} sizes="100px" /></Link>
              </td>
              <td className="woosw-item--info">
                <div className="woosw-item--name"><Link href={p.path}>{p.name}</Link></div>
                <div className="woosw-item--price"><span className="woocommerce-Price-amount amount">{euro(p.price)}</span></div>
              </td>
              <td className="woosw-item--actions">
                <div className="woosw-item--stock"><p className={`stock ${p.inStock ? "in-stock" : "out-of-stock"}`}>{p.inStock ? "In stock" : "Out of stock"}</p></div>
                <div className="woosw-item--atc">
                  {p.inStock && p.variable && <Link className="button" href={p.path}>Select options</Link>}
                  {p.inStock && !p.variable && <AddToCartButton productId={p.id} className="button add_to_cart_button ajax_add_to_cart" label="Add to cart" />}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

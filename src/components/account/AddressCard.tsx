// src/components/account/AddressCard.tsx
import Link from "@/components/layout/SkelLink";
import type { Address, AddressType } from "@/types/account";

export default function AddressCard({ type, address }: { type: AddressType; address: Address }) {
  const lines = [[address.first_name, address.last_name].filter(Boolean).join(" "), address.company, address.address_1, address.address_2, address.city, address.state_name || address.state, address.postcode].filter(Boolean);
  const title = type === "billing" ? "Billing address" : "Shipping address";
  return (
    <div className={`woocommerce-Address u-column${type === "billing" ? 1 : 2}`}>
      <div className="woocommerce-Address-title title">
        <h3>{title}</h3>
        <Link href={`/my-account/edit-address/${type}/`} className="edit">{lines.length ? "Edit" : "Add"} {type === "billing" ? "Billing" : "Shipping"} address</Link>
      </div>
      <address>{lines.length ? lines.map((l, i) => <span key={i}>{l}<br /></span>) : "You have not set up this type of address yet."}</address>
    </div>
  );
}

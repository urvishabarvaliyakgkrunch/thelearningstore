// src/components/account/OrderAddresses.tsx
import type { Address } from "@/types/account";

const lines = (a: Address) =>
  [`${a.first_name ?? ""} ${a.last_name ?? ""}`.trim(), a.company, a.address_1, a.address_2, a.city, a.state_name || a.state, a.postcode, a.country_name || a.country].filter(Boolean);

const Phone = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
);
const Mail = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
);

function Block({ title, a, email }: { title: string; a: Address; email?: boolean }) {
  return (
    <div className="woocommerce-column">
      <h2 className="woocommerce-column__title">{title}</h2>
      <address>
        {lines(a).map((l, i) => <span key={i}>{l}<br /></span>)}
        {a.phone ? <p className="woocommerce-customer-details--phone"><Phone /> {a.phone}</p> : null}
        {email && a.email ? <p className="woocommerce-customer-details--email"><Mail /> {a.email}</p> : null}
      </address>
    </div>
  );
}

// Billing + shipping side by side, like the WooCommerce order pages (country name, phone and email included)
export default function OrderAddresses({ billing, shipping }: { billing: Address; shipping: Address }) {
  return (
    <section className="woocommerce-customer-details">
      <div className="woocommerce-columns woocommerce-columns--addresses col2-set addresses">
        <Block title="Billing address" a={billing} email />
        {lines(shipping).length ? <Block title="Shipping address" a={shipping} /> : null}
      </div>
    </section>
  );
}

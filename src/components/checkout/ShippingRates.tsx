// src/components/checkout/ShippingRates.tsx
import { euro } from "@/lib/html";
import type { Cart } from "@/types/cart";

type Props = { cart: Cart; busy: boolean; onChoose: (rateId: string, packageId: number) => void };

// Delivery options WooCommerce offers for the address typed above (shown only for goods that ship)
export default function ShippingRates({ cart, busy, onChoose }: Props) {
  if (!cart.needsShipping) return null;
  return (
    <tr className="woocommerce-shipping-totals shipping">
      <th>Shipment</th>
      <td data-title="Shipment">
        {cart.shippingRates.length === 0 ? (
          <p>Enter your address to see the delivery options.</p>
        ) : (
          <ul id="shipping_method" className="woocommerce-shipping-methods">
            {cart.shippingRates.map((r) => (
              <li key={r.id}>
                <input type="radio" className="shipping_method" name="shipping_method" id={`sm_${r.id}`} checked={r.selected} disabled={busy} onChange={() => onChoose(r.id, cart.shippingPackage)} />
                <label htmlFor={`sm_${r.id}`}>{r.name}{r.price > 0 ? <>:{euro(r.price)} <small className="includes_tax">(incl. tax)</small></> : null}</label>
              </li>
            ))}
          </ul>
        )}
      </td>
    </tr>
  );
}

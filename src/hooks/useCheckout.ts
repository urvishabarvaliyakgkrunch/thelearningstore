// src/hooks/useCheckout.ts
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { getCartToken } from "@/lib/cartApi";
import { initialForm, storeAddresses, validate } from "@/lib/checkoutForm";
import { chooseShipping, saveCustomer } from "@/store/cartStore";
import { useCart } from "@/hooks/useCart";
import type { AddressForm, CheckoutConfig, CheckoutForm, FieldErrors, PlaceOrderReply } from "@/types/checkout";

type Saved = { billing: Record<string, string>; shipping: Record<string, string>; email: string } | null;
const ADDRESS_KEYS: (keyof AddressForm)[] = ["first_name", "last_name", "company", "address_1", "address_2", "city", "state", "postcode", "country"];

// The address is complete enough for WooCommerce to price delivery and tax
const complete = (a: AddressForm, config: CheckoutConfig) =>
  !!(a.first_name && a.last_name && a.address_1 && a.city && a.postcode && a.country && (!config.countries.find((c) => c.code === a.country)?.states || a.state));

const pick = (src: Record<string, string>, base: AddressForm, config: CheckoutConfig): AddressForm => {
  const out = { ...base };
  for (const k of ADDRESS_KEYS) if (src[k]) out[k] = src[k];
  // Saved counties are county codes (CO) when WooCommerce saved them; anything else is left empty to choose again
  const states = config.countries.find((c) => c.code === out.country)?.states;
  if (states && !states[out.state]) out.state = "";
  return out;
};

export function useCheckout(config: CheckoutConfig) {
  const { cart, busy } = useCart();
  const [form, setForm] = useState<CheckoutForm>(() => initialForm(config));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const touched = useRef(false);

  // A logged-in customer gets the saved addresses (only until they type something)
  useEffect(() => {
    // a guest has no saved address: no call (one Vercel function run less per checkout view)
    const loggedIn = document.cookie.split("; ").includes("tls_logged_in=1");
    (loggedIn ? fetch("/api/account/addresses/") : Promise.reject(new Error("guest"))).then((r) => r.json() as Promise<Saved>).then((saved) => {
      if (!saved || touched.current) return;
      setForm((f) => ({
        ...f,
        billing: { ...pick(saved.billing, f.billing, config), email: saved.billing.email || saved.email, phone: saved.billing.phone ?? "" },
        shipping: pick(saved.shipping, f.shipping, config),
      }));
    }).catch(() => {});
    if (new URLSearchParams(window.location.search).get("payment") === "failed") setMessage("The payment was not completed. Your cart is saved, please try again.");
  }, [config]);

  // Tell WooCommerce the address (delivery options + tax) once it is complete; waits a moment while typing
  // sent = the places + number of items WooCommerce already knows: a corrected name changes no price, so it is no new call
  // (the order itself always carries the full address)
  const { billing, shipping, shipToDifferent } = form;
  const sent = useRef("");
  useEffect(() => {
    const target = shipToDifferent ? shipping : billing;
    if (!complete(target, config) || cart.items.length === 0) return;
    const { billing: b, shipping: s } = storeAddresses({ ...form, billing, shipping, shipToDifferent });
    const key = JSON.stringify([...[b, s].map((a) => [a.country, a.state, a.postcode, a.city, a.address_1]), cart.items.length]);
    if (key === sent.current) return;
    const timer = setTimeout(async () => {
      sent.current = key;
      const ok = await saveCustomer(/^\S+@\S+\.\S+$/.test(b.email ?? "") ? b : null, s);
      if (!ok && sent.current === key) sent.current = ""; // failed: the next change sends it again
    }, 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- form is only read for notes/payment, which do not matter here
  }, [billing.country, billing.state, billing.postcode, billing.city, billing.address_1, billing.first_name, billing.last_name, shipping.country, shipping.state, shipping.postcode, shipping.city, shipping.address_1, shipToDifferent, cart.items.length]);

  const setField = (scope: "billing" | "shipping", field: string, value: string) => {
    touched.current = true;
    setForm((f) => ({ ...f, [scope]: { ...f[scope], [field]: value } }));
    setErrors((e) => ({ ...e, [`${scope}_${field}`]: undefined }));
  };
  const patch = (p: Partial<CheckoutForm>) => { touched.current = true; setForm((f) => ({ ...f, ...p })); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const found = validate(form, config, cart.needsShipping);
    if (cart.needsShipping && !cart.shippingRates.some((r) => r.selected)) setMessage("Please enter your address and choose a delivery option.");
    else setMessage("");
    setErrors(found);
    if (Object.keys(found).length || (cart.needsShipping && !cart.shippingRates.some((r) => r.selected))) {
      document.querySelector(".woocommerce-invalid, .tls-field-error")?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setPending(true);
    const { billing: b, shipping: s } = storeAddresses(form);
    try {
      const res = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Cart-Token": getCartToken() ?? "" },
        body: JSON.stringify({ billing_address: b, shipping_address: s, customer_note: form.notes, payment_method: form.payment }),
      });
      const out = (await res.json()) as PlaceOrderReply;
      if (res.ok && out.redirect) {
        window.location.assign(out.redirect); // our order page, or WooCommerce's pay page for Viva
        return; // keep the button disabled while the browser leaves
      }
      setMessage(out.message ?? "Your order could not be placed. Please try again.");
      if (out.errors) setErrors((prev) => ({ ...prev, ...out.errors }));
    } catch {
      setMessage("Could not reach the shop. Please check your connection and try again.");
    }
    setPending(false);
  }

  return { cart, busy, form, errors, pending, message, setField, patch, submit, choose: chooseShipping };
}

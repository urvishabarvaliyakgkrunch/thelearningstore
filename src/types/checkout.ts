// src/types/checkout.ts
import type { StoreAddressInput } from "@/types/cart";

export type CheckoutCountry = { code: string; name: string; states: Record<string, string> | null };
export type PaymentMethod = { id: string; title: string; description: string; icon_urls?: string[] };
export type CheckoutConfig = { methods: PaymentMethod[]; countries: CheckoutCountry[]; all_countries?: CheckoutCountry[]; default_country: string; terms: string; privacy: string };

export type AddressForm = Omit<StoreAddressInput, "email" | "phone">;
export type CheckoutForm = {
  billing: AddressForm & { email: string; phone: string };
  shipping: AddressForm;
  shipToDifferent: boolean;
  notes: string;
  payment: string;
  terms: boolean;
};
export type FieldErrors = Partial<Record<string, string>>;

// Answer of POST /api/checkout/ (browser <-> our server)
export type PlaceOrderReply = { redirect?: string; message?: string; errors?: FieldErrors };

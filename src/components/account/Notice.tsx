// src/components/account/Notice.tsx
import type { FormState } from "@/types/account";

export default function Notice({ state }: { state: FormState }) {
  if (state?.error) return <ul className="woocommerce-error" role="alert"><li>{state.error}</li></ul>;
  if (state?.ok) return <div className="woocommerce-message" role="status">{state.ok}</div>;
  return null;
}

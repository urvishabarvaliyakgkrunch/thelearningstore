// src/components/checkout/PaymentBox.tsx
import { Fragment } from "react";
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import type { CheckoutConfig, FieldErrors } from "@/types/checkout";

type Props = {
  config: CheckoutConfig; payment: string; terms: boolean; errors: FieldErrors; pending: boolean; message: string;
  onPayment: (id: string) => void; onTerms: (v: boolean) => void;
};

// "/media/plugins/x/logo.svg" -> "/api/wp-icon/?p=plugins/x/logo.svg"; anything else (PNG, other hosts) = null
const svgFile = (src: string) => (/^\/media\/(?:plugins|uploads)\/.+\.svg$/i.test(src) ? `/api/wp-icon/?p=${src.slice("/media/".length)}` : null);

// Payment methods + terms + Place order (same markup as WooCommerce so the copied CSS applies)
export default function PaymentBox({ config, payment, terms, errors, pending, message, onPayment, onTerms }: Props) {
  return (
    <div id="payment" className="woocommerce-checkout-payment">
      <ul className="wc_payment_methods payment_methods methods">
        {config.methods.map((m) => (
          <li key={m.id} className={`wc_payment_method payment_method_${m.id}`}>
            <input id={`payment_method_${m.id}`} type="radio" className="input-radio" name="payment_method" checked={payment === m.id} onChange={() => onPayment(m.id)} />
            <label htmlFor={`payment_method_${m.id}`}>
              {m.title}
              {m.icon_urls?.map((src) => (
                svgFile(src)
                  // an SVG is shown as it is by next/image, so the browser would ask /media/ itself (403 from the WP firewall): our server reads it
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img key={src} src={svgFile(src)!} alt={m.title} width={96} height={24} />
                  : <Image key={src} src={src} alt={m.title} width={96} height={24} sizes="96px" />
              ))}
            </label>
            {payment === m.id && m.description ? <div className="payment_box"><p>{m.description}</p></div> : null}
          </li>
        ))}
      </ul>
      {errors.payment ? <p className="tls-field-error" role="alert">{errors.payment}</p> : null}
      <div className="form-row place-order">
        {config.privacy ? (
          <div className="woocommerce-privacy-policy-text">
            <p>
              {config.privacy.split("[privacy_policy]").map((part, i, all) => (
                <Fragment key={i}>{part}{i < all.length - 1 ? <Link href="/privacy/" className="woocommerce-privacy-policy-link" target="_blank">privacy policy</Link> : null}</Fragment>
              ))}
            </p>
          </div>
        ) : null}
        {config.terms ? (
          <p className="form-row validate-required">
            <label className="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
              <input type="checkbox" className="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox" checked={terms} onChange={(e) => onTerms(e.target.checked)} /> <span>{config.terms}</span>
            </label>
            {errors.terms ? <span className="tls-field-error" role="alert">{errors.terms}</span> : null}
          </p>
        ) : null}
        {message ? <ul className="woocommerce-error" role="alert"><li>{message}</li></ul> : null}
        <button type="submit" className="button alt" id="place_order" disabled={pending} aria-busy={pending}>{pending ? "Placing order…" : "Place order"}</button>
      </div>
    </div>
  );
}

// src/components/layout/NewsletterForm.tsx
"use client";

import { useState, useTransition } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { newsletterAction } from "@/app/actions/forms";
import { checkEmail, FORM_ERROR } from "@/lib/formValidation";

// Same markup + messages as the CF7 newsletter form. Sends through the server action -> Contact Form 7 (form id CF7_NEWSLETTER_ID).
export default function NewsletterForm() {
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const ready = useHydrated(); // a submit before React runs would be a native GET (email in the address)

  return (
    <div className="wpcf7">
      <form
        className={`wpcf7-form tls-main-footer__form ${pending ? "submitting" : result?.ok ? "sent" : result || invalid ? "invalid" : "init"}`}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const d = new FormData(form);
          const msg = checkEmail(String(d.get("your-email") ?? ""));
          setError(msg);
          setInvalid(!!msg);
          setResult(null);
          if (msg || pending) return;
          startTransition(async () => {
            const res = await newsletterAction(d);
            setResult(res.ok ? { ok: true, text: res.message } : { ok: false, text: res.error });
            if (res.ok) form.reset();
          });
        }}
      >
        <input type="text" name="tls_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
        <div className="tls-main-footer__input-group">
          <p>
            <label>
              <br />
              <span className="wpcf7-form-control-wrap">
                <input className={`wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email${error ? " wpcf7-not-valid" : ""}`} type="email" name="your-email" placeholder="Your email" autoComplete="email" aria-required="true" aria-invalid={!!error} />
                {error && <span className="wpcf7-not-valid-tip" aria-hidden="true">{error}</span>}
              </span>
            </label>
            <input className="wpcf7-form-control wpcf7-submit has-spinner" type="submit" value="Send" disabled={pending || !ready} />
          </p>
        </div>
        <div className="tls-main-footer__agree">
          <p>
            <label className="tls-newsletter-agree">
              <span className="wpcf7-form-control-wrap">
                <span className="wpcf7-form-control wpcf7-checkbox">
                  <span className="wpcf7-list-item first last">
                    <label>
                      <input type="checkbox" name="agree" value="I have read and agree to the" />
                      <span className="wpcf7-list-item-label">I have read and agree to the</span>
                    </label>
                  </span>
                </span>
              </span>{" "}
              I have read and agree to the{" "}
              <a href="/privacy-policy/" target="_blank" rel="noopener"><strong>Privacy Policy</strong></a>
            </label>
          </p>
        </div>
        <div className="wpcf7-response-output" aria-hidden={!invalid && !result}>{result ? result.text : invalid ? FORM_ERROR : ""}</div>
      </form>
    </div>
  );
}

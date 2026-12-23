// src/components/layout/NewsletterForm.tsx
"use client";

import { useState } from "react";
import { checkEmail, FORM_ERROR } from "@/lib/formValidation";

// Same markup + messages as the CF7 newsletter form. Sending is wired when the WP endpoint is decided.
export default function NewsletterForm() {
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="wpcf7">
      <form
        className={`wpcf7-form tls-main-footer__form ${invalid ? "invalid" : "init"}`}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const msg = checkEmail(String(new FormData(e.currentTarget).get("your-email") ?? ""));
          setError(msg);
          setInvalid(!!msg);
        }}
      >
        <div className="tls-main-footer__input-group">
          <p>
            <label>
              <br />
              <span className="wpcf7-form-control-wrap">
                <input className={`wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email${error ? " wpcf7-not-valid" : ""}`} type="email" name="your-email" placeholder="Your email" autoComplete="email" aria-required="true" aria-invalid={!!error} />
                {error && <span className="wpcf7-not-valid-tip" aria-hidden="true">{error}</span>}
              </span>
            </label>
            <input className="wpcf7-form-control wpcf7-submit has-spinner" type="submit" value="Send" />
          </p>
        </div>
        <div className="tls-main-footer__agree">
          <p>
            <label className="tls-newsletter-agree">
              <span className="wpcf7-form-control-wrap">
                <span className="wpcf7-form-control wpcf7-checkbox">
                  <span className="wpcf7-list-item first last">
                    <label>
                      <input type="checkbox" name="agree" />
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
        <div className="wpcf7-response-output" aria-hidden={!invalid}>{invalid ? FORM_ERROR : ""}</div>
      </form>
    </div>
  );
}

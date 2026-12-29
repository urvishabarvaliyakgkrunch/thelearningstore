// src/components/layout/NewsletterForm.tsx
"use client";

import { useState, useTransition } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { newsletterAction } from "@/app/actions/forms";
import { checkEmail, FORM_ERROR } from "@/lib/formValidation";

// Email box + Send button: same look as the WP footer (kg-custom-3.css). Borders beat cf7.css / reset.css (utilities layer).
const EMAIL = [
  "relative z-[2] float-left mb-[7px] h-full min-h-[38px] w-[500px] min-w-9 max-w-full rounded-[3px] border border-tls-border bg-white px-2 py-[5px]",
  "font-[family-name:inherit] text-[16px] leading-[1.3] text-tls-text outline-none transition-all duration-[70ms] ease-[ease-out] placeholder:text-tls-placeholder max-980:w-full",
].join(" ");
const SEND = [
  "absolute top-1 right-0 z-[2] m-0 h-full max-h-[30px] min-h-5 w-min min-w-5 grow -translate-x-[5px] cursor-pointer rounded-[3px] border-0 bg-tls-blue pr-[14px] pl-[38px]",
  "bg-icon-envelope bg-[length:14px] bg-[position:left_15px_center] font-[family-name:inherit] text-[12px] leading-none font-normal text-white normal-case transition-[background] duration-200 ease-[ease]",
  "max-460:relative max-460:top-0 max-460:right-0 max-460:mt-[7px] max-460:ml-[7px]",
].join(" ");
// The CF7 checkbox wrappers: one line, no gaps
const AGREE_BOX = "m-0 inline-flex items-center p-0 leading-none";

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
        className={`wpcf7-form m-0 ${pending ? "submitting" : result?.ok ? "sent" : result || invalid ? "invalid" : "init"}`}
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
        <div className="flex max-w-full items-stretch gap-0 max-575:block max-575:w-full max-575:flex-none">
          <p className="relative mb-0 max-980:mb-[5px] max-980:w-fit max-575:block max-575:w-full max-575:max-w-full max-575:flex-none">
            <label className="max-575:block max-575:w-full">
              <br className="hidden" />
              <span className="wpcf7-form-control-wrap max-575:block max-575:w-full">
                <input className={`${EMAIL} wpcf7-form-control wpcf7-email wpcf7-validates-as-required wpcf7-text wpcf7-validates-as-email${error ? " wpcf7-not-valid" : ""}`} type="email" name="your-email" placeholder="Your email" autoComplete="email" aria-required="true" aria-invalid={!!error} />
                {error && <span className="wpcf7-not-valid-tip" aria-hidden="true">{error}</span>}
              </span>
            </label>
            <input className={`${SEND} wpcf7-form-control wpcf7-submit has-spinner`} type="submit" value="Send" disabled={pending || !ready} />
          </p>
        </div>
        <div className="mt-3 text-[16px] leading-[1.4] text-tls-text">
          <p className="m-0">
            <label className="flex cursor-pointer items-center gap-[6px] text-[11px] leading-[1.3] whitespace-nowrap text-tls-muted">
              <span className={`wpcf7-form-control-wrap ${AGREE_BOX}`}>
                <span className={`wpcf7-form-control wpcf7-checkbox ${AGREE_BOX}`}>
                  <span className={`wpcf7-list-item first last ${AGREE_BOX}`}>
                    <label className={`${AGREE_BOX} cursor-pointer gap-2`}>
                      <input className="m-0 h-[14px] w-[14px] shrink-0" type="checkbox" name="agree" value="I have read and agree to the" />
                      <span className="wpcf7-list-item-label hidden">I have read and agree to the</span>
                    </label>
                  </span>
                </span>
              </span>{" "}
              I have read and agree to the{" "}
              <a className="text-tls-orange no-underline hover:underline focus:underline" href="/privacy/" target="_blank" rel="noopener"><strong>Privacy Policy</strong></a>
            </label>
          </p>
        </div>
        <div className="wpcf7-response-output" aria-hidden={!invalid && !result}>{result ? result.text : invalid ? FORM_ERROR : ""}</div>
      </form>
    </div>
  );
}

// src/components/product/ReviewForm.tsx
"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { reviewAction } from "@/app/actions/forms";
import { checkEmail } from "@/lib/formValidation";
import { CHECK, FIELD, LABEL, STAR_BTN, STARS, starSvg, SUBMIT } from "./productTabsStyles";

const SAVED = "tls_review_author"; // "Save my name, email ..." (WP keeps these in a cookie; here the browser's storage)
const subscribe = () => () => {};
const loggedInNow = () => document.cookie.split("; ").includes("tls_logged_in=1");
const RATING_LABELS = ["1 of 5 stars", "2 of 5 stars", "3 of 5 stars", "4 of 5 stars", "5 of 5 stars"];

// Same markup and fields as the WooCommerce review form on WP:
// logged out = notes, stars, review, name, email, "save my details" checkbox, Submit; logged in = stars, review, Submit.
// Sent to WP with the writeReview mutation (moderated there)
export default function ReviewForm({ productId, productName, hasReviews }: { productId: number; productName: string; hasReviews: boolean }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const ready = useHydrated(); // before React runs, a submit would be a native GET (name + email in the address)
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0); // star under the mouse (preview)
  const loggedIn = useSyncExternalStore(subscribe, loggedInNow, () => false); // server + first paint = the logged-out form
  const author = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const consent = useRef<HTMLInputElement>(null);

  // details saved by "Save my name, email ..." come back into the fields
  useEffect(() => {
    if (loggedIn) return;
    try {
      const s = JSON.parse(localStorage.getItem(SAVED) ?? "null") as { author?: string; email?: string } | null;
      if (s && author.current && email.current) {
        author.current.value = s.author ?? "";
        email.current.value = s.email ?? "";
        if (consent.current) consent.current.checked = true;
      }
    } catch {}
  }, [loggedIn]);

  return (
    <div id="review_form_wrapper">
      <div id="review_form">
        <div id="respond" className="comment-respond">
          <span id="reply-title" className="comment-reply-title" role="heading" aria-level={3}>
            {hasReviews ? "Add a review" : `Be the first to review “${productName}”`}
          </span>
          <form
            className="comment-form"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              if (!rating) return setMsg({ ok: false, text: "Please select a rating" });
              const d = new FormData(form);
              d.set("rating", String(rating));
              if (!loggedIn && checkEmail(String(d.get("email") ?? ""))) return setMsg({ ok: false, text: "Please enter a valid email address." });
              if (pending) return;
              setMsg(null);
              startTransition(async () => {
                const res = await reviewAction(d);
                setMsg(res.ok ? { ok: true, text: res.message } : { ok: false, text: res.error });
                if (res.ok) {
                  try {
                    if (!loggedIn && d.get("wp-comment-cookies-consent")) localStorage.setItem(SAVED, JSON.stringify({ author: d.get("author"), email: d.get("email") }));
                    else localStorage.removeItem(SAVED);
                  } catch {}
                  form.reset();
                  setRating(0);
                }
              });
            }}
          >
            {!loggedIn && <p className="comment-notes"><span id="email-notes">Your email address will not be published.</span> <span className="required-field-message">Required fields are marked <span className="required">*</span></span></p>}
            <input type="hidden" name="product" value={productId} />
            <input className="rounded-[12px]" type="text" name="tls_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            <div className="comment-form-rating">
              <label className={LABEL} htmlFor="rating">Your rating&nbsp;<span className="required">*</span></label>
              {/* WooCommerce hides its select and draws 5 clickable stars in its place; same here, with real buttons */}
              <div className={`kg-review-stars ${STARS}`} role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
                {RATING_LABELS.map((label, i) => (
                  <button key={label} type="button" role="radio" aria-checked={rating === i + 1} aria-label={label} className={`kg-review-star${(hover || rating) > i ? " is-on" : ""} ${STAR_BTN}`} onMouseEnter={() => setHover(i + 1)} onFocus={() => setHover(i + 1)} onBlur={() => setHover(0)} onClick={() => { setRating(i + 1); setMsg(null); }}>
                    <svg className={starSvg((hover || rating) > i)} viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2.6 15.1,8.6 21.8,9.6 16.9,14.3 18.1,21 12,17.8 5.9,21 7.1,14.3 2.2,9.6 8.9,8.6" /></svg>
                  </button>
                ))}
              </div>
            </div>
            <p className="comment-form-comment"><label className={LABEL} htmlFor="comment">Your review&nbsp;<span className="required">*</span></label><textarea className={FIELD} id="comment" name="comment" cols={45} rows={8} required /></p>
            {!loggedIn && (
              <>
                <p className="comment-form-author"><label className={LABEL} htmlFor="author">Name&nbsp;<span className="required">*</span></label><input className={FIELD} id="author" name="author" type="text" autoComplete="name" size={30} required ref={author} /></p>
                <p className="comment-form-email"><label className={LABEL} htmlFor="email">Email&nbsp;<span className="required">*</span></label><input className={FIELD} id="email" name="email" type="email" autoComplete="email" size={30} required ref={email} /></p>
                <p className="comment-form-cookies-consent"><input className={CHECK} id="wp-comment-cookies-consent" name="wp-comment-cookies-consent" type="checkbox" value="yes" ref={consent} /> <label className={LABEL} htmlFor="wp-comment-cookies-consent">Save my name, email, and website in this browser for the next time I comment.</label></p>
              </>
            )}
            {msg && <p role="status" style={{ color: msg.ok ? "#2e7d32" : "#c62828", margin: "0 0 12px" }}>{msg.text}</p>}
            <p className="form-submit"><input name="submit" type="submit" id="submit" className={`submit ${SUBMIT}`} value="Submit" disabled={pending || !ready} /></p>
          </form>
        </div>
      </div>
    </div>
  );
}

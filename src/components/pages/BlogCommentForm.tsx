// src/components/pages/BlogCommentForm.tsx
"use client";

import { useState, useTransition } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { commentAction } from "@/app/actions/forms";
import { checkEmail, checkRequired } from "@/lib/formValidation";

const Field = ({ id, label, required, textarea }: { id: string; label: string; required?: boolean; textarea?: boolean }) => (
  <div className={`tls-blog-single__form-group${required ? " tls-blog-single__form-group--required" : ""}`}>
    <label className="tls-blog-single__label" htmlFor={id}>{label}</label>
    <div className="tls-blog-single__field">
      {textarea ? (
        <textarea name={id} rows={10} id={id} className="tls-blog-single__textarea" required={required} />
      ) : (
        <input type={id === "email" ? "email" : "text"} name={id} id={id} className="tls-blog-single__input" required={required} />
      )}
    </div>
  </div>
);

// Posts the comment to WP (tls-forms/v1/comment): WP moderation + spam rules decide if it shows.
export default function BlogCommentForm({ slug }: { slug: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const ready = useHydrated(); // a submit before React runs would be a native GET (email in the address)

  return (
    <form
      className="tls-blog-single__form"
      id="commentform"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const d = new FormData(form);
        const bad = checkRequired(String(d.get("author") ?? "")) || checkEmail(String(d.get("email") ?? "")) || checkRequired(String(d.get("comment") ?? ""));
        if (bad) return setMsg({ ok: false, text: "Please fill in your name, a valid email and your comment." });
        if (pending) return;
        setMsg(null);
        startTransition(async () => {
          const res = await commentAction(d);
          setMsg(res.ok ? { ok: true, text: res.message } : { ok: false, text: res.error });
          if (res.ok) form.reset();
        });
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <input type="text" name="tls_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      <Field id="author" label="Your Name" required />
      <Field id="email" label="E-Mail Address" required />
      <Field id="url" label="entry_website" />
      <Field id="comment" label="Comments" required textarea />
      {msg && <p role="status" style={{ color: msg.ok ? "#2e7d32" : "#c62828", margin: "0 0 12px" }}>{msg.text}</p>}
      <div className="tls-blog-single__buttons">
        <button type="submit" className="tls-blog-single__submit" name="submit" disabled={pending || !ready}>Submit</button>
      </div>
    </form>
  );
}

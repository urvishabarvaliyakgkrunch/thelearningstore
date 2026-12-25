// src/app/actions/forms.ts
// Contact + newsletter = the SAME Contact Form 7 forms as on WP (CF7 REST feedback API: mail template, recipients,
// spam checks and any newsletter add-on stay as set in WP). Blog comments = plugin "TLS Headless" (tls-forms/v1/comment).
// Form ids: .env CF7_CONTACT_ID / CF7_NEWSLETTER_ID (defaults = staging ids; check them on live). Never cached.
"use server";

import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/account/currentUser";
import { wpFetch } from "@/lib/wpFetch";

export type FormResult = { ok: true; message: string } | { ok: false; error: string };

const text = (d: FormData, k: string) => String(d.get(k) ?? "").trim();
const CONTACT_ID = process.env.CF7_CONTACT_ID || "8516";
const NEWSLETTER_ID = process.env.CF7_NEWSLETTER_ID || "46268";
const DOWN = "Could not reach the shop. Please try again.";

// Send the named fields to a CF7 form and return CF7's own message
async function cf7(id: string, fields: Record<string, string>): Promise<FormResult> {
  const body = new FormData();
  body.set("_wpcf7_unit_tag", `wpcf7-f${id}-p0-o1`);
  for (const [k, v] of Object.entries(fields)) if (v) body.set(k, v);
  try {
    const res = await wpFetch(`${process.env.WP_URL}/wp-json/contact-form-7/v1/contact-forms/${id}/feedback`, {
      method: "POST", cache: "no-store", deadlineMs: 30_000, body,
    });
    const json = (await res.json().catch(() => null)) as { status?: string; message?: string } | null;
    if (!json?.status) return { ok: false, error: DOWN };
    return json.status === "mail_sent" ? { ok: true, message: json.message ?? "Thank you. It has been sent." } : { ok: false, error: json.message ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, error: DOWN };
  }
}

// Honeypot filled = bot: pretend success, send nothing
// honeypot: a hidden field real visitors never fill (named so Chrome autofill does not fill it: a field called "website" got filled and the form silently did nothing)
const bot = (d: FormData) => text(d, "tls_hp") !== "";
const OK: FormResult = { ok: true, message: "Thank you for your message. It has been sent." };

export async function contactAction(d: FormData): Promise<FormResult> {
  if (bot(d)) return OK;
  return cf7(CONTACT_ID, { "your-name": text(d, "your-name"), "your-email": text(d, "your-email"), "your-message": text(d, "your-message") });
}

export async function newsletterAction(d: FormData): Promise<FormResult> {
  if (bot(d)) return OK;
  return cf7(NEWSLETTER_ID, { "your-email": text(d, "your-email"), agree: text(d, "agree") });
}

export async function commentAction(d: FormData): Promise<FormResult> {
  if (bot(d)) return OK;
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
  const fields = { slug: text(d, "slug"), author: text(d, "author"), email: text(d, "email"), url: text(d, "url"), comment: text(d, "comment"), ip };
  try {
    const res = await wpFetch(`${process.env.WP_URL}/wp-json/tls-forms/v1/comment`, {
      method: "POST", cache: "no-store", deadlineMs: 30_000, headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; moderated?: boolean; message?: string; code?: string } | null;
    if (res.ok && json?.ok) return { ok: true, message: json.moderated ? "Thank you. Your comment is waiting for approval." : "Thank you. Your comment has been submitted." };
    if (res.status === 404 && json?.code === "rest_no_route") return { ok: false, error: "Comments are not installed on WordPress yet." };
    return { ok: false, error: String(json?.message ?? "Something went wrong. Please try again.") };
  } catch {
    return { ok: false, error: DOWN };
  }
}

// Product review = WooGraphQL writeReview mutation (WP applies its own rules: moderation, "verified owners only", spam)
export async function reviewAction(d: FormData): Promise<FormResult> {
  if (bot(d)) return OK;
  const id = Number(text(d, "product"));
  const rating = Number(text(d, "rating"));
  if (!id || !(rating >= 1 && rating <= 5)) return { ok: false, error: "Please select a rating." };
  // logged-in customers do not type name + email (the form hides them): take them from the account
  let author = text(d, "author");
  let email = text(d, "email");
  if (!author || !email) {
    const me = await getCurrentUser();
    if (!me) return { ok: false, error: "Please fill in your name and email." };
    author = me.user.display_name || me.user.username;
    email = me.user.email;
  }
  try {
    const res = await wpFetch(`${process.env.WP_URL}/graphql`, {
      method: "POST", cache: "no-store", deadlineMs: 30_000, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `mutation($on:Int!,$c:String!,$r:Int!,$a:String!,$e:String!){ writeReview(input:{commentOn:$on,content:$c,rating:$r,author:$a,authorEmail:$e}){ rating } }`,
        variables: { on: id, c: text(d, "comment"), r: Math.round(rating), a: author, e: email },
      }),
    });
    const json = (await res.json().catch(() => null)) as { data?: { writeReview?: { rating?: number } | null }; errors?: { message: string }[] } | null;
    if (json?.data?.writeReview) return { ok: true, message: "Thank you. Your review is waiting for approval." };
    return { ok: false, error: json?.errors?.[0]?.message?.replace(/<[^>]*>/g, "") ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, error: DOWN };
  }
}

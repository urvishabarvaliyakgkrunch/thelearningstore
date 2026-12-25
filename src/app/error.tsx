"use client";
// src/app/error.tsx
// Shown when a page throws while rendering (inside the site layout, so header + footer stay).
import ErrorPage from "@/components/pages/ErrorPage";

export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <ErrorPage
      title="Something went wrong"
      message="Sorry, this page could not be loaded. Please try again in a moment."
      action={<button type="button" className="tls-error__btn" onClick={() => retry()}>Try again</button>}
    />
  );
}

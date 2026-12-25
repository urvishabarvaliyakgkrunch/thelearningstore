// src/app/not-found.tsx
import type { Metadata } from "next";
import ErrorPage from "@/components/pages/ErrorPage";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return <ErrorPage title="Page not found" code="404" message="Sorry, we could not find the page you were looking for. It may have moved or no longer exists." />;
}

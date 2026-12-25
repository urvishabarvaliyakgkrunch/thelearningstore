// src/app/contact-us/page.tsx
import type { Metadata } from "next";
import { getContactSettings } from "@/lib/wpContactPage";
import ContactPage from "@/components/pages/ContactPage";

// same cached call as the page (no extra WP call for the title)
export async function generateMetadata(): Promise<Metadata> {
  const { title } = await getContactSettings();
  return title ? { title } : {};
}

export default function Page() {
  return <ContactPage />;
}

// src/app/layout.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Ubuntu } from "next/font/google";
import Footer from "@/components/layout/Footer";
import CompareDock from "@/components/lists/CompareDock";
import Header from "@/components/layout/Header";
import NavGate from "@/components/layout/NavGate";
import CartNotice from "@/components/cart/CartNotice";
import WishlistNotice from "@/components/lists/WishlistNotice";
import WishlistSync from "@/components/lists/WishlistSync";
import WishlistLoginPopup from "@/components/lists/WishlistLoginPopup";
import CartSync from "@/components/cart/CartSync";
import QuickViewModal from "@/components/quickview/QuickViewModal";
import SelectOptionsModal from "@/components/shop/SelectOptionsModal";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

const ubuntu = Ubuntu({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), // relative canonical / Open Graph links become full URLs
  title: { default: "The Learning Store", template: "%s | The Learning Store" },
  openGraph: { siteName: "The Learning Store", type: "website", locale: "en_IE" },
  // site icon (the WP site icon, 200x200 PNG); /favicon.ico is rewritten to the same file in next.config.ts
  icons: { icon: [{ url: "/images/favicon.png", type: "image/png", sizes: "200x200" }], apple: "/images/favicon.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={ubuntu.variable}>
      <body>
        <Header />
        <NavGate>{children}</NavGate>
        <Footer />
        <Suspense fallback={null}><QuickViewModal /></Suspense>
        <Suspense fallback={null}><SelectOptionsModal /></Suspense>
        <Suspense fallback={null}><CompareDock /></Suspense>
        <CartNotice />
        <WishlistSync />
        <WishlistNotice />
        <WishlistLoginPopup />
        <Suspense fallback={null}><CartSync /></Suspense>
        <Suspense fallback={null}><ScrollToTop /></Suspense>
      </body>
    </html>
  );
}

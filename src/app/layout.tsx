// src/app/layout.tsx
import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import Footer from "@/components/layout/Footer";
import CompareDock from "@/components/lists/CompareDock";
import Header from "@/components/layout/Header";
import QuickViewModal from "@/components/quickview/QuickViewModal";
import "./globals.css";

const ubuntu = Ubuntu({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "The Learning Store", template: "%s | The Learning Store" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={ubuntu.variable}>
      <body>
        <Header />
        {children}
        <Footer />
        <QuickViewModal />
        <CompareDock />
      </body>
    </html>
  );
}

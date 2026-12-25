// src/components/lists/ListShell.tsx
import type { ReactNode } from "react";

// Hello-Elementor page frame used by the wishlist / compare pages
export default function ListShell({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`woocommerce woocommerce-page ${className}`}>
      <main id="content" className="site-main page type-page hentry">
        <div className="page-header"><h1 className="entry-title">{title}</h1></div>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

// src/app/my-account/loading.tsx
export default function Loading() {
  return (
    <div className="woocommerce woocommerce-page woocommerce-account" role="status" aria-label="Loading your account">
      <main id="content" className="site-main page type-page hentry">
        <div className="page-header"><h1 className="entry-title">My account</h1></div>
        <div className="page-content" style={{ minHeight: 320 }} />
      </main>
    </div>
  );
}

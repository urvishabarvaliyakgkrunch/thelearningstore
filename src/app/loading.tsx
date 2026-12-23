// src/app/loading.tsx
// Simple skeleton that mirrors the home layout (hero block + category row)
export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="tls-loading">
      <div className="tls-loading__hero" />
      <div className="tls-loading__row" />
    </div>
  );
}

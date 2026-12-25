// src/app/my-account/layout.tsx
// Per-user (logged-in) data: these pages are intentionally dynamic
export const instant = false;

export default function MyAccountLayout({ children }: LayoutProps<"/my-account">) {
  return children;
}

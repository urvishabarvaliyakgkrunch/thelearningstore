// src/components/pages/ErrorPage.tsx
import Link from "@/components/layout/SkelLink";
import type { ReactNode } from "react";
import PageFrame from "./PageFrame";

type Props = { title: string; code?: string; message: string; action?: ReactNode };

// 404 + error page body: same shell as the policy pages, big code, message, links back into the shop
export default function ErrorPage({ title, code, message, action }: Props) {
  return (
    <PageFrame prefix="tls-policy" title={title} crumbs={[{ name: title, href: "#" }]}>
      <div className="tls-error">
        {code && <p className="tls-error__code" aria-hidden="true">{code}</p>}
        <p className="tls-error__text">{message}</p>
        <div className="tls-error__actions">
          {action}
          <Link className="tls-error__btn" href="/">Back to home</Link>
          <Link className="tls-error__btn tls-error__btn--alt" href="/shop/">Go to shop</Link>
        </div>
      </div>
    </PageFrame>
  );
}

// src/components/layout/HeaderTopBar.tsx
import Link from "next/link";
import { getGlobal } from "@/lib/wpGlobal";
import AuthMenu from "./AuthMenu";
import { PhoneIcon } from "./Icons";

// Top grey strip: phone + account links (ACF options in WP)
export default async function HeaderTopBar() {
  const { topBar } = await getGlobal();
  return (
    <div className="top-bar">
      <div className="header-inner top-bar__inner">
        {topBar.phoneHref ? (
          <a className="top-bar__phone" href={topBar.phoneHref}>
            <PhoneIcon />
            <span>{topBar.phoneText}</span>
          </a>
        ) : <span />}
        <nav className="top-bar__links" aria-label="Account">
          {topBar.links.map((l) => (
            /^(log ?in|sign ?in)$/i.test(l.title) ? <AuthMenu key={l.title} label={l.title} href={l.href} /> : <Link prefetch={false} key={l.title} href={l.href}>{l.title}</Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

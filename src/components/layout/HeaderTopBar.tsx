// src/components/layout/HeaderTopBar.tsx
import NavLink from "./NavLink";
import { getGlobal } from "@/lib/wpGlobal";
import AuthMenu from "./AuthMenu";
import { PhoneIcon } from "./Icons";
import { HEADER_INNER, TOP_LINK } from "./headerStyles";

// Top grey strip: phone + account links (ACF options in WP)
export default async function HeaderTopBar() {
  const { topBar } = await getGlobal();
  return (
    <div className="static z-3 flex h-[35px] w-full items-center justify-between border-b border-tls-panel bg-tls-topbar">
      <div className={`${HEADER_INNER} flex h-full items-center justify-between`}>
        {topBar.phoneHref ? (
          <a className={`${TOP_LINK} [&_svg]:h-5 [&_svg]:w-5 [&_svg_path]:fill-tls-grey`} href={topBar.phoneHref}>
            <PhoneIcon />
            <span>{topBar.phoneText}</span>
          </a>
        ) : <span />}
        <nav className="flex items-center" aria-label="Account">
          {topBar.links.map((l) => (
            /^(log ?in|sign ?in)$/i.test(l.title) ? <AuthMenu key={l.title} label={l.title} href={l.href} className={TOP_LINK} /> : <NavLink key={l.title} className={TOP_LINK} href={l.href}>{l.title}</NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

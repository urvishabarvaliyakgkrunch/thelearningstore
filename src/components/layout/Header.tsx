// src/components/layout/Header.tsx
import { Suspense } from "react";
import { getCategoryPanels } from "@/lib/wpCategoryMenu";
import { getGlobal } from "@/lib/wpGlobal";
import { getMenus } from "@/lib/wpMenus";
import HeaderBehavior from "./HeaderBehavior";
import HeaderMenuBar from "./HeaderMenuBar";
import HeaderMidBar from "./HeaderMidBar";
import HeaderTopBar from "./HeaderTopBar";
import MobileHeader from "./MobileHeader";

export default async function Header() {
  const [{ right }, panels, { logo }] = await Promise.all([getMenus(), getCategoryPanels(), getGlobal()]);
  return (
    <header className="kg-site-header">
      <div className="header-desktop">
        <HeaderTopBar />
        <HeaderMidBar />
        <HeaderMenuBar panels={panels} rightMenu={right} />
      </div>
      <MobileHeader panels={panels} rightMenu={right} logo={logo} />
      <Suspense fallback={null}><HeaderBehavior /></Suspense>
    </header>
  );
}

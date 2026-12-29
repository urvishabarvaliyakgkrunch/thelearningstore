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
    <header className="kg-site-header sticky top-[-135px] z-100 mx-auto my-0 w-full items-center font-site text-tls-text [box-shadow:0_10px_30px_rgba(0,0,0,.1)] [transition:background-color_.07s_linear,box-shadow_.2s_ease] max-1024:top-[-35px] [&.is-sticky]:[box-shadow:0_6px_24px_rgba(0,0,0,0.16)]">
      <div className="max-1024:hidden">
        <HeaderTopBar />
        <HeaderMidBar />
        <HeaderMenuBar panels={panels} rightMenu={right} />
      </div>
      <MobileHeader panels={panels} rightMenu={right} logo={logo} />
      <Suspense fallback={null}><HeaderBehavior /></Suspense>
    </header>
  );
}

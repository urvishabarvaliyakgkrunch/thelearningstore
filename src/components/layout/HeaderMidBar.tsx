// src/components/layout/HeaderMidBar.tsx
import Image from "next/image";
import NavLink from "./NavLink";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";
import HeaderCart from "./HeaderCart";
import { HEADER_INNER } from "./headerStyles";

// Blue strip: centered logo + cart pill with dropdown
export default async function HeaderMidBar() {
  const { logo } = await getGlobal();
  return (
    <div className="relative z-5 h-[100px] bg-tls-blue">
      <div className={`${HEADER_INNER} relative flex h-full items-center justify-end`}>
        <div className="absolute inset-y-0 right-0 left-0 z-2 mx-auto flex w-[33%] min-w-[275px] items-center justify-center">
          <NavLink href="/" className="flex h-full w-full items-center justify-center bg-[url(/images/header/header-shadow.png)] bg-contain bg-bottom bg-no-repeat px-[30px] py-0 transition-all duration-[75ms] ease-[ease-out] [&_img]:relative [&_img]:h-auto [&_img]:max-h-full [&_img]:w-auto [&_img]:max-w-full [&_img]:self-center [&_img]:[scale:1.2] [&_img]:[transition:transform_.15s_ease-out]" title="The Learning Store">
            {logo.src ? <Image src={wpImage(logo.src)} alt={logo.alt} width={240} height={104} sizes="240px" loading="eager" /> : <span>{logo.alt}</span>}
          </NavLink>
        </div>
        <HeaderCart />
      </div>
    </div>
  );
}

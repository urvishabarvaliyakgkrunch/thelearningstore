// src/components/layout/HeaderMidBar.tsx
import Image from "next/image";
import Link from "next/link";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";
import HeaderCart from "./HeaderCart";

// Blue strip: centered logo + cart pill with dropdown
export default async function HeaderMidBar() {
  const { logo } = await getGlobal();
  return (
    <div className="mid-bar">
      <div className="header-inner mid-bar__inner">
        <div className="logo-wrap">
          <Link prefetch={false} href="/" className="logo" title="The Learning Store">
            {logo.src ? <Image src={wpImage(logo.src)} alt={logo.alt} width={240} height={104} sizes="240px" priority /> : <span>{logo.alt}</span>}
          </Link>
        </div>
        <HeaderCart />
      </div>
    </div>
  );
}

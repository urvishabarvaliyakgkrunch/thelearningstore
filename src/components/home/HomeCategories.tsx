// src/components/home/HomeCategories.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { wpImageOr } from "@/lib/wpUrl";
import type { HomeCategory } from "@/types/home";
import { HOME_BAND, HOME_BOX } from "./homeStyles";

export default function HomeCategories({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className={`${HOME_BAND} max-760:px-0 max-760:py-[30px]`}>
      <div className={`${HOME_BOX} px-[35px] max-760:px-5`}>
        <div className="grid grid-cols-[repeat(6,1fr)] gap-x-0 gap-y-[10px] max-1100:grid-cols-[repeat(4,1fr)] max-760:grid-cols-[repeat(2,1fr)] max-760:gap-[10px]">
          {categories.map((c) => (
            <Link key={c.href} className="group flex flex-col items-center px-[10px] py-[25px] text-center text-tls-blue no-underline [transition:color_0.2s_ease] max-760:px-2 max-760:py-[15px]" href={c.href}>
              <span className="mx-auto my-0 block aspect-square w-[160px] max-w-full overflow-hidden rounded-[50%] border-2 border-transparent p-[2px] [box-shadow:rgba(0,0,0,0.1)_0_4px_12px] [transition:border-color_0.25s_ease,box-shadow_0.25s_ease] group-hover:border-tls-blue group-hover:[box-shadow:rgba(0,0,0,0.1)_0_10px_30px] group-focus:border-tls-blue group-focus:[box-shadow:rgba(0,0,0,0.1)_0_10px_30px] max-760:w-[130px]">
                <Image className="block h-full w-full rounded-[50%] object-cover" src={wpImageOr(c.image)} alt={c.name} width={420} height={420} sizes="(max-width: 760px) 50vw, 170px" />
              </span>
              <span className="mx-0 mt-2 mb-0 block px-[10px] py-[5px] text-[22px] leading-[1.5] font-bold [word-break:break-word] text-tls-blue group-hover:text-tls-blue-dark group-focus:text-tls-blue-dark max-1100:text-[18px] max-760:text-[16px] max-760:leading-[1.35]">{c.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

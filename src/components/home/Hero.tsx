// src/components/home/Hero.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { wpImage } from "@/lib/wpUrl";
import type { Hero as HeroData } from "@/types/home";

// Tile and its image share the min height (WP theme breakpoints)
const TILE_H = "min-h-[224px] max-1300:min-h-[280px] max-767:min-h-[200px] max-480:min-h-[220px]";

// Big banner on the left, two promo tiles on the right.
// Every image goes through next/image (WebP, q90, sizes below), so the WP host is never asked by the browser.
export default function Hero({ hero }: { hero: HeroData }) {
  return (
    <section className="mx-0 w-full max-w-full">
      <div className="grid min-h-[450px] grid-cols-[2fr_1fr] gap-[15px] bg-tls-light max-1300:grid-cols-[1fr]">
        <div className="relative flex min-h-[450px] overflow-hidden bg-tls-blue-dark max-767:min-h-[380px]">
          {hero.image && <Image className="absolute inset-0 h-full w-full object-cover object-center" src={wpImage(hero.image)} alt="Homepage" width={1370} height={782} sizes="(max-width: 900px) 100vw, 900px" preload loading="eager" fetchPriority="high" />}
          <div className="relative z-1 flex min-h-[450px] flex-col items-start justify-center pt-10 pr-[60px] pb-10 pl-[170px] text-left max-1300:px-10 max-1300:py-[30px] max-767:min-h-[380px] max-767:px-5 max-767:py-6">
            <h1 className="m-0 mb-4 text-left text-[length:clamp(40px,calc(75/1200*100vw),75px)] leading-none font-normal text-white">
              {hero.title.map((line, i) => (
                <span key={line}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
            </h1>
            <p className="m-0 mb-[10px] border border-tls-border bg-white px-[15px] py-[5px] text-[length:clamp(14px,calc(30/1200*100vw),30px)] leading-[1.3] font-normal text-tls-blue">{hero.tagline}</p>
            <div className="flex flex-wrap justify-start gap-[10px] max-575:gap-[3px]">
              {hero.buttons.map((b) => (
                <Link key={b.title} className="inline-block rounded-lg border border-tls-blue-dark bg-tls-blue-dark px-3 py-[11px] text-[20px] leading-[1.2] font-normal text-white no-underline [transition:background_0.3s_ease,color_0.3s_ease,border-color_0.3s_ease] hover:border-white hover:bg-white hover:text-tls-blue hover:no-underline focus:border-white focus:bg-white focus:text-tls-blue focus:no-underline max-1024:p-[10px] max-1024:text-[15px] max-575:text-[14px]" href={b.href}>{b.title}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-rows-[1fr_1fr] gap-[15px] bg-tls-light max-1300:grid-cols-[1fr_1fr] max-1300:grid-rows-[auto] max-480:grid-cols-[1fr]">
          {hero.tiles.map((t) => (
            <Link key={t.href} className={`relative block overflow-hidden no-underline ${TILE_H}`} href={t.href}>
              <Image className={`block h-full w-full object-cover object-center [transition:transform_0.4s_ease] ${TILE_H}`} src={wpImage(t.image)} alt={t.alt} width={1264} height={726} sizes="(max-width: 900px) 100vw, 450px" loading="eager" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

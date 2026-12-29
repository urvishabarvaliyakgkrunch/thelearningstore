// src/components/shop/CategorySlider.tsx
"use client";

import Link from "@/components/layout/SkelLink";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Navigation, Pagination } from "swiper/modules";
import Swiper from "swiper";
import { wpImageOr } from "@/lib/wpUrl";

// Prev / next arrow: black square, orange chevron (Swiper's own arrow CSS), faded when Swiper disables it
const ARROW = "static m-0 h-[unset] w-[unset] rounded-none border-0 border-none border-current bg-black! bg-none! text-[#f28033]! visible [transition:color_0.2s_ease] after:text-[12px] after:font-[700] [&.swiper-button-disabled]:opacity-[0.35]";

export type SliderCat = { id: number; name: string; path: string; image: string | null; desc: string };

// Subcategory cards (same Swiper settings as the WP theme)
export default function CategorySlider({ intro, cats }: { intro: string; cats: SliderCat[] }) {
  const root = useRef<HTMLElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || !el.current) return;
    const nav = root.current.querySelector<HTMLElement>(".kg-category-slider__nav");
    const sync = (s: Swiper) => {
      if (nav) nav.hidden = s.isLocked;
      if (dots.current) dots.current.hidden = s.isLocked;
    };
    const swiper = new Swiper(el.current, {
      modules: [Navigation, Pagination],
      slidesPerView: 1, slidesPerGroup: 1, spaceBetween: 0, speed: 500, watchOverflow: true,
      navigation: { nextEl: root.current.querySelector(".kg-category-slider__arrow--next") as HTMLElement, prevEl: root.current.querySelector(".kg-category-slider__arrow--prev") as HTMLElement },
      pagination: { el: dots.current, clickable: true },
      breakpoints: {
        480: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 14 },
        768: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 16 },
        1024: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 15 },
      },
      on: { init: sync, resize: sync, breakpoint: sync, update: sync },
    });
    return () => {
      swiper.destroy();
    };
  }, []);

  return (
    <section className="mx-0 mt-0 mb-[30px]" ref={root}>
      <div className="mx-0 mt-0 mb-[16px] flex flex-col items-start justify-between gap-[16px]">
        <div className="min-w-0 shrink grow basis-[0%]">
          <div className="m-0 text-[14px] leading-[1.5] text-tls-empty">{intro && <p className="m-0 text-[16px] text-tls-text">{intro}</p>}</div>
        </div>
        <div className="kg-category-slider__nav flex w-full shrink-0 items-center [justify-content:end] gap-[8px] [&[hidden]]:hidden!">
          <button type="button" className={`kg-category-slider__arrow--prev swiper-button-prev ${ARROW}`} aria-label="Previous" />
          <button type="button" className={`kg-category-slider__arrow--next swiper-button-next ${ARROW}`} aria-label="Next" />
        </div>
      </div>
      <div className="relative">
        <div className="mx-0 my-[20px] border-b-[1px] [border-bottom-style:solid] border-b-[#e5e5e5] pt-0 pr-0 pb-[15px] pl-0 [font-family:Ubuntu] text-[20px] font-[600] text-[#0c9c41]! capitalize">subcategory</div>
        {/* kg-category-slider__swiper: hook for the before-Swiper layout in shop.css */}
        <div className="swiper kg-category-slider__swiper w-full overflow-hidden pb-[28px]" ref={el}>
          <div className="swiper-wrapper">
            {cats.map((c, i) => (
              <div key={c.id} className="swiper-slide">
                <Link className="group/card mr-[15px] ml-[15px] flex h-full flex-col border-[1px]! border-solid! border-[#3fb5b5]! bg-[#cfcfcf]! bg-none no-underline [transition:border-color_0.2s_ease,box-shadow_0.2s_ease] hover:bg-[#e3c3c3]! hover:[box-shadow:none] [&:focus:not(:hover)]:[box-shadow:rgba(19,117,188,0.12)_0px_8px_20px] max-760:mr-0 max-760:ml-0" href={c.path}>
                  <span className="block aspect-square overflow-hidden border-[1px] border-solid border-[#e5e5e5] bg-transparent bg-none">
                    <Image className="block h-full w-full object-cover [transition:all_0.3s_ease] group-hover/card:[transform:scale(1.3)]" src={wpImageOr(c.image)} alt="" width={300} height={300} sizes="300px" loading={i < 4 ? "eager" : "lazy"} /* Swiper lays slides out only after the JS runs: lazy ones waited for it */ />
                  </span>
                  <button type="button" className="absolute top-[50%] left-[50%] mx-auto my-0 w-fit! rounded-[4px]! border-[1px]! border-solid! border-black! bg-black! bg-none! px-[20px]! py-[7px]! text-[12px]! font-[700] text-[#f28033]! uppercase opacity-[0] [text-shadow:none] [transform:translate(-50%,300%)] group-hover/card:opacity-100 group-hover/card:[transition:all_0.2s] group-hover/card:[transform:translate(-50%)]">View all</button>
                  <span className="flex shrink grow basis-[0%] flex-col items-center justify-center px-[5px] py-[10px] text-left">
                    <span className="mx-0 mt-0 mb-[12px] block w-full text-[14px] leading-[1.1] font-[600] text-[#4646f0] capitalize">{c.name}</span>
                    <span className="m-0 block min-h-auto text-[14px] leading-[1.5] font-[400] text-[#fc0fe8]!">{c.desc}</span>
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
        <div className="swiper-pagination absolute right-0 bottom-0 left-0 leading-[0] [&_.swiper-pagination-bullet]:m-[4px]! [&_.swiper-pagination-bullet]:h-[11px] [&_.swiper-pagination-bullet]:w-[11px] [&_.swiper-pagination-bullet]:bg-[#d8d8d8] [&_.swiper-pagination-bullet]:bg-none [&_.swiper-pagination-bullet]:opacity-[1] [&_.swiper-pagination-bullet-active]:bg-tls-empty! [&[hidden]]:hidden!" ref={dots} />
      </div>
    </section>
  );
}

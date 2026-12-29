// src/components/home/ProductSlider.tsx
"use client";

import { useEffect, useRef } from "react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import Swiper from "swiper";
import type { ReactNode } from "react";
import { SLIDER_ARROW } from "./homeStyles";

type Props = { variant: "topsellers" | "newproducts"; children: ReactNode };

// Same breakpoints as the WP kg-custom.js
const BREAKPOINTS = {
  topsellers: { 320: { slidesPerView: 2, spaceBetween: 10 }, 471: { slidesPerView: 3, spaceBetween: 20 }, 761: { slidesPerView: 4, spaceBetween: 20 }, 1301: { slidesPerView: 7, spaceBetween: 20 } },
  newproducts: { 471: { slidesPerView: 2, spaceBetween: 10 }, 761: { slidesPerView: 3, spaceBetween: 20 }, 1101: { slidesPerView: 4, spaceBetween: 20 } },
};

export default function ProductSlider({ variant, children }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrap.current || !el.current) return;
    const swiper = new Swiper(el.current, {
      modules: [Autoplay, Navigation, Pagination],
      slidesPerView: 1,
      spaceBetween: 20,
      speed: 500,
      watchOverflow: true,
      autoplay: { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { nextEl: wrap.current.querySelector(".swiper-button-next") as HTMLElement, prevEl: wrap.current.querySelector(".swiper-button-prev") as HTMLElement },
      pagination: { el: dots.current, clickable: true },
      breakpoints: BREAKPOINTS[variant],
    });
    return () => {
      swiper.destroy();
    };
  }, [variant]);

  return (
    <div className={`group/wrap relative overflow-visible px-[22px] py-0 max-575:px-0`} ref={wrap}>
      <div className={`swiper relative w-full overflow-hidden`} ref={el}>
        <div className="swiper-wrapper box-border flex">{children}</div>
        <div className="swiper-pagination static mx-0 mt-[15px] mb-[10px] flex items-center justify-center gap-2 [&_.swiper-pagination-bullet]:m-0 [&_.swiper-pagination-bullet]:block [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:rounded-[50%] [&_.swiper-pagination-bullet]:bg-tls-dot [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet-active]:bg-tls-orange!" ref={dots} />
      </div>
      <div className={`swiper-button-prev ${SLIDER_ARROW} left-2 after:[transform:translateX(1.5px)_rotate(-135deg)]`} aria-label="Previous" />
      <div className={`swiper-button-next ${SLIDER_ARROW} right-2 after:[transform:translateX(-1.5px)_rotate(45deg)]`} aria-label="Next" />
    </div>
  );
}

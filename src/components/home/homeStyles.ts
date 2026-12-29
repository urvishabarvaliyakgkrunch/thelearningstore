// src/components/home/homeStyles.ts
// Tailwind class strings shared by the home page parts (same look as the WP theme kg-custom.css)

// <main> of the home page (and its loading skeleton): full width, no theme padding / 1140px limit
export const HOME_MAIN = "site-main m-0 w-full max-w-full p-0";

// Grey band + 1280px box of the category grid and the product sliders
export const HOME_BAND = "mx-0 w-full max-w-full overflow-hidden bg-tls-wash";
export const HOME_BOX = "mx-auto my-0 max-w-[min(100%,1280px)] py-0";

// Slider heading with the short orange line under it
export const HOME_TITLE =
  "relative m-0 mb-5 p-0 pb-[10px] leading-[1.3] font-normal text-tls-text after:absolute after:bottom-0 after:left-0 after:block after:h-px after:w-[50px] after:bg-tls-orange after:content-['']";

// Round dark arrow on the slider edge; shows on hover of the slider, never when Swiper disables it, hidden on phones
export const SLIDER_ARROW = [
  "absolute top-1/2 z-20 mt-[-14px] box-border h-7 w-7 rounded-[50%] border-[3px] border-solid border-white bg-tls-arrow text-white opacity-0 invisible",
  "[box-shadow:0_0_6px_rgba(0,0,0,0.18)] [transition:opacity_0.2s_ease,visibility_0.2s_ease,background_0.2s_ease] hover:bg-tls-orange",
  "group-hover/wrap:visible group-hover/wrap:opacity-100 [&.swiper-button-disabled]:pointer-events-none [&.swiper-button-disabled]:invisible! [&.swiper-button-disabled]:opacity-0!",
  "[&_.swiper-navigation-icon]:hidden max-575:hidden after:h-[7px] after:w-[7px] after:border-solid after:border-white after:[border-width:2px_2px_0_0] after:content-['']",
].join(" ");

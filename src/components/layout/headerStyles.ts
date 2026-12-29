// src/components/layout/headerStyles.ts
// Tailwind class strings shared by the header parts (same look as the WP theme tls-header.css).
// Plain link / list / button resets inside the header + the AWS search box stay in styles/aws.css (plugin markup).

// 1320px content box of every header strip
export const HEADER_INNER = "mx-auto my-0 w-full max-w-[1320px] px-5";

// Phone + account links in the desktop top bar
export const TOP_LINK =
  "flex gap-[6px] overflow-hidden pt-[5px] pr-[5px] pb-[6px] pl-[5px] text-[13px] font-bold text-ellipsis whitespace-nowrap text-tls-grey transition-[color] duration-150 ease-[ease] hover:text-tls-orange";

// Three white bars (mobile menu button). In the mobile menu list the same icon is smaller and grey (MENU_ICON_SMALL).
export const MENU_ICON = [
  "relative block h-[2px] w-[22px] bg-white transition-all duration-200 ease-[ease]",
  "before:absolute before:top-[-7px] before:block before:h-[2px] before:w-[22px] before:bg-white before:transition-all before:duration-200 before:ease-[ease] before:content-['']",
  "after:absolute after:top-[7px] after:block after:h-[2px] after:w-[22px] after:bg-white after:transition-all after:duration-200 after:ease-[ease] after:content-['']",
].join(" ");
export const MENU_ICON_SMALL = [
  "relative block h-[2px] w-[18px] bg-tls-muted transition-all duration-200 ease-[ease]",
  "before:relative before:top-[-5px] before:block before:h-[2px] before:w-[18px] before:bg-tls-muted before:transition-all before:duration-200 before:ease-[ease] before:content-['']",
  "after:relative after:top-[3px] after:block after:h-[2px] after:w-[18px] after:bg-tls-muted after:transition-all after:duration-200 after:ease-[ease] after:content-['']",
].join(" ");

// Off-canvas panel (mobile search / menu): slides in when HeaderBehavior adds .kg-open
export const OFF_CANVAS = "fixed z-1001 bg-white [transition:transform_0.28s_ease] [&.kg-open]:[transform:translate(0,0)]";
export const OFF_CANVAS_HEAD = "flex items-center justify-end bg-tls-head px-[10px] pt-0 pb-[6px]";
export const OFF_CANVAS_CLOSE = "cursor-pointer border-none bg-transparent p-0 text-[40px] leading-none text-tls-grey";

// Mobile menu rows
export const MOBILE_LINK = "block p-[10px] font-site text-[16px] font-normal normal-case text-tls-text transition-[color] duration-150 ease-[ease] hover:text-tls-blue";
export const ACC_TOGGLE =
  "w-full items-center justify-between gap-2 border-none bg-transparent py-2 pr-0 pl-[33px] text-left font-site text-[16px] font-normal whitespace-normal text-tls-grey cursor-pointer transition-[color] duration-150 ease-[ease] group-[.kg-open]/acc:bg-tls-head";

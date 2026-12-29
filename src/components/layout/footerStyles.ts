// src/components/layout/footerStyles.ts
// Tailwind class strings used by more than one footer element (same look as the WP theme kg-custom.css footer)

// Orange tooltip above the element with its data-tooltip text (socials, payment icons)
export const TOOLTIP = [
  "relative",
  "after:pointer-events-none after:invisible after:absolute after:bottom-[calc(100%+8px)] after:left-1/2 after:z-20 after:-translate-x-1/2 after:whitespace-nowrap",
  "after:rounded-[3px] after:bg-tls-orange after:px-[7.2px] after:py-[2.4px] after:text-[12px] after:leading-[1.4286] after:text-white after:opacity-0",
  "after:transition-[opacity,visibility] after:duration-150 after:ease-[ease] after:content-[attr(data-tooltip)]",
  "before:pointer-events-none before:invisible before:absolute before:bottom-[calc(100%+3px)] before:left-1/2 before:z-20 before:h-0 before:w-0 before:-translate-x-1/2",
  "before:border-[5px] before:border-b-0 before:border-transparent before:border-t-tls-orange before:opacity-0",
  "before:transition-[opacity,visibility] before:duration-150 before:ease-[ease] before:content-['']",
  "hover:after:visible hover:after:opacity-100 hover:before:visible hover:before:opacity-100",
  "focus-visible:after:visible focus-visible:after:opacity-100 focus-visible:before:visible focus-visible:before:opacity-100",
].join(" ");

// Centred 1280px box of the link columns and the copyright line
export const FOOTER_INNER = "mx-auto my-0 max-w-[min(100%,1280px)] max-1300:px-[35px] max-760:px-5";

// Column heading with the short orange line under it
export const FOOTER_TITLE =
  "relative m-0 mb-[15px] p-0 pb-[10px] text-[17px] leading-[1.3] font-normal text-tls-text after:absolute after:bottom-0 after:left-0 after:block after:h-px after:w-[50px] after:bg-tls-orange after:content-['']";

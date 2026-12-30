// src/components/pages/pageStyles.ts
// Tailwind class strings of the WP page templates (About Us, Privacy / Delivery / Terms, Brands, Blog, Blog post):
// the shared shell = main, title, breadcrumb, container > row > col. Old rules: styles/about-policy.css, blog.css, brands.css.
// The editor HTML inside `.content` (WP text) keeps its rules in the css files.

export const MAIN = "m-0! max-w-full! bg-tls-topbar p-0! text-[16px] leading-[1.5] font-[400] text-tls-text [font-family:Ubuntu,sans-serif]";
export const WRAPPER = "relative mx-auto my-0 flex max-w-full grow flex-col";
export const TITLE =
  "relative mx-auto my-[30px] block w-full border-0 border-b-[1px] border-solid border-tls-border p-0 text-[30px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] ";
export const TITLE_GAP = "max-760:my-[20px]"; // about, policy, brands
export const TITLE_GAP_BLOG = "max-760:mb-[20px]"; // blog, post (top stays 30px)
export const TITLE_SIZE = "max-760:text-[26px]";
export const TITLE_SIZE_BRANDS = "max-760:text-[22px]";
export const CRUMB_SMALL = "max-760:text-[12px]"; // brands: smaller breadcrumb on phones
export const TITLE_TEXT =
  "relative z-[2] mx-auto my-0 block max-w-[1320px] bg-inherit px-[20px] text-tls-text after:relative after:mt-[10px] after:block after:h-[1px] after:bg-tls-orange after:content-[''] max-359:text-[16px]";
export const CRUMBS = "relative order-[-1] flex min-h-[auto] items-center bg-white py-0";
export const CRUMB_LIST =
  "relative z-[2] mx-auto my-0 block w-full max-w-[1320px] list-none overflow-x-auto overflow-y-hidden rounded-none bg-transparent px-[20px] py-[10px] text-left whitespace-nowrap";
export const CRUMB_ITEM =
  "relative mt-0 inline-block [word-break:break-all] last:pointer-events-none last:no-underline [&:not(:first-child)]:before:relative [&:not(:first-child)]:before:top-[1px] [&:not(:first-child)]:before:px-[5px] [&:not(:first-child)]:before:text-tls-grey [&:not(:first-child)]:before:content-['→']";
export const CRUMB_LINK = "inline-flex items-center text-[13px] text-tls-grey no-underline hover:text-tls-grey hover:no-underline focus:text-tls-grey focus:no-underline";
export const HOME_ICON = "inline-flex items-center text-[13px] leading-[1] text-tls-grey";
export const SR_ONLY = "absolute m-[-1px] h-[1px] w-[1px] overflow-hidden border-0 p-0 whitespace-nowrap [clip:rect(0,0,0,0)]";
// small differences between the templates
export const TITLE_LINE_DOWN = "after:top-[1px]"; // blog, post, brands
export const TITLE_LINE_SHORT = "after:w-[50px]"; // brands
export const TITLE_LINE_LONG = "after:w-[100px]"; // the others
export const CONTAINER_TALL = "pb-[40px]"; // blog list
export const CONTAINER_NORMAL = "pb-[20px]";
export const CONTAINER = "mx-auto my-0 box-border flex w-full max-w-[1320px] flex-col px-[20px] pt-0";
export const ROW = "m-0 flex grow flex-wrap";
export const COL = "flex w-full flex-col p-0";

// About Us extras
export const ABOUT_BODY = "block shrink grow basis-[0%] text-left";
export const ABOUT_HEADING = "mt-[15px] mr-0 mb-[20px] ml-0 text-[36px] leading-[1.1] font-[400] text-tls-text [font-family:Ubuntu,sans-serif]";
export const ABOUT_IMAGE_WRAP = "mt-0 mr-0 mb-[15px] ml-0 text-[16px] leading-[1.5] text-tls-text";
export const ABOUT_IMAGE = "block h-auto max-w-full border-0";

// ---------- Brands page ----------
export const BR_INDEX = "sticky top-0 z-[10] mt-0 mr-0 mb-[25px] ml-0 flex flex-wrap items-center bg-white p-[5px] text-[16px] font-[400] text-tls-text [font-family:Ubuntu,sans-serif]";
export const BR_INDEX_LABEL = "mt-[4px] mr-[20px] mb-[4px] ml-0 text-[16px] font-[700] whitespace-nowrap text-tls-text [font-family:Ubuntu,sans-serif]";
export const BR_INDEX_LETTERS = "m-0 block min-w-0 shrink grow basis-[0%] overflow-x-auto whitespace-nowrap [scrollbar-width:none]";
export const BR_INDEX_LINK =
  "m-0 inline-block text-[16px] font-[400] text-tls-orange! underline [font-family:Ubuntu,sans-serif] [margin-inline-end:20px] hover:no-underline focus:no-underline max-760:[margin-inline-end:14px]";
export const BR_LETTER =
  "m-0 mb-[15px] p-0 text-[22px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] [scroll-margin-top:100px] after:relative after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";
export const BR_GRID = "mt-0 mr-0 mb-[25px] ml-0 grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-[20px] max-760:grid-cols-[repeat(auto-fill,minmax(110px,1fr))] max-760:gap-[15px]";
export const BR_ITEM = "min-w-0";
export const BR_CARD =
  "group/card box-border flex h-full w-full flex-col items-center justify-start rounded-[3px] bg-white p-[8px] text-center text-[16px] leading-[1.15] font-[400] text-tls-orange! no-underline [font-family:Ubuntu,sans-serif] [transition:box-shadow_0.15s_ease] [box-shadow:0_5px_50px_-10px_rgba(0,0,0,0.05)] hover:no-underline hover:[box-shadow:0_10px_30px_rgba(0,0,0,0.1)]";
export const BR_CARD_IMG = "mx-auto mt-0 mb-[6px] block aspect-[135/136] h-auto w-full max-w-[135px] object-contain";
export const BR_CARD_NAME = "mt-0 block text-[16px] leading-[1.15] font-[400] text-tls-orange! underline [font-family:Ubuntu,sans-serif] [word-break:break-word] group-hover/card:no-underline";

// src/components/lists/wishlistStyles.ts
// Tailwind class strings for the /wishlist/ page (table + guest message) and the guest "please log in" popup.
// Written whole (no string pieces glued together), so Tailwind sees every class.

// ---- /wishlist/ page ----
export const WL_CONTENT = "mx-auto mb-0 box-border max-w-[1140px] pt-[10px] pr-0 pb-[50px] pl-0 max-600:pr-[20px] max-600:pb-[40px] max-600:pl-[20px]";
export const WL_GUEST = "mx-auto max-w-[1140px] pt-[28px] pb-[56px] text-[16px] leading-[1.5] text-tls-text";
export const WL_GUEST_LINK = "font-[500] text-[#1273bc] underline hover:text-[#f5a000]";

export const WL_TABLE = "m-0 w-full [border-collapse:collapse] border-[1px] border-solid border-tls-border bg-white p-0";
export const WL_ROW = "group";
const CELL = "border-0 border-b-[1px] border-solid border-tls-border bg-white px-[16px] py-[14px] align-middle group-last:border-b-0 group-hover:bg-tls-wash";
export const WL_TD_REMOVE = `${CELL} w-[40px] text-center text-[0px] shrink-0 grow-0 basis-[14px]`;
export const WL_REMOVE =
  "inline-block w-[14px] cursor-pointer text-center before:inline-block before:text-[26px] before:leading-[1] before:font-[400] before:text-tls-placeholder before:not-italic before:[font-family:inherit] before:content-['×'] hover:before:text-[#cc6055]";
export const WL_TD_IMAGE = `${CELL} w-[100px]`;
export const WL_IMG = "m-0 block h-auto w-[80px] rounded-[2px] border-0 p-0 [box-shadow:none]";
export const WL_TD_INFO = `${CELL} max-600:w-[calc(50%_-_18px)]!`;
export const WL_NAME = "font-[700] text-tls-text no-underline hover:text-tls-orange hover:no-underline";
export const WL_PRICE = "mt-[4px] text-tls-grey";
export const WL_TD_ACTIONS = `${CELL} w-[200px] text-right max-600:w-auto`;
export const WL_STOCK = "mt-0 mr-0 mb-[8px] ml-0 text-[13px]";
export const WL_ATC = "inline-block cursor-pointer rounded-[3px] border-0 bg-tls-blue px-[20px] py-[10px] text-[13px] text-white! uppercase no-underline hover:bg-tls-orange";

// ---- guest popup (WPC Smart Wishlist look) ----
export const POP_CLOSED = "invisible opacity-0";
export const POP_OPEN = "visible opacity-100";
export const POP_ROOT = "fixed top-0 left-0 z-[99999989] box-border h-full w-full bg-[rgba(0,0,0,0.7)] text-[14px] [transition:opacity_0.3s_ease] [&_*]:box-border";
export const POP_INNER = "relative block h-full w-full";
const CONTENT = "absolute left-[50%] flex h-auto max-h-full w-full max-w-[440px] flex-col overflow-hidden rounded-[8px] bg-white p-0 [box-shadow:rgba(0,0,0,0.28)_0px_14px_40px] [font-family:Ubuntu,sans-serif] [transform:translate3d(-50%,-50%,0)] [transition:all_0.5s_ease]";
export const POP_CONTENT_CLOSED = `${CONTENT} top-[40%]`;
export const POP_CONTENT_OPEN = `${CONTENT} top-[50%]`;
export const POP_TOP = "relative m-0 h-[54px] shrink-0 grow-0 basis-auto self-stretch bg-tls-blue pr-[60px] pl-[22px] text-[18px] leading-[54px] font-[500] tracking-[0.2px] text-white";
export const POP_COUNT = "before:content-['('] after:content-[')']";
export const POP_CLOSE =
  "absolute top-0 right-0 inline-block h-[54px] cursor-pointer text-white normal-case opacity-[0.85] leading-[54px] font-[400] [transition:opacity_0.15s_ease,background-color_0.15s_ease] hover:bg-[rgba(255,255,255,0.15)] hover:opacity-100 after:inline-block after:float-right after:h-[54px] after:w-[54px] after:text-center after:text-[18px] after:leading-[54px] after:font-[400] after:not-italic after:normal-case after:content-[''] after:[font-family:woosw] after:[-webkit-font-smoothing:antialiased]";
export const POP_MID = "relative m-0 block min-h-0 shrink grow basis-auto self-stretch overflow-x-hidden overflow-y-auto bg-white p-0";
export const POP_MSG = "block h-auto pt-[34px] pr-[24px] pb-[18px] pl-[24px] text-center text-[16px] leading-[1.5] text-tls-text";
export const POP_BOT = "relative flex shrink-0 grow-0 basis-auto flex-col self-stretch bg-white pt-[6px] pr-[24px] pb-[24px] pl-[24px] text-[14px] text-white normal-case";
export const POP_BOT_INNER = "flex w-full flex-row flex-nowrap items-center justify-between gap-[12px] max-480:flex-col";
const POP_LINK =
  "inline-flex min-h-[42px] shrink grow basis-0 cursor-pointer items-center justify-center rounded-[3px] border-[1px] border-solid border-tls-blue px-[12px] text-center text-[14px] leading-[1.2] font-[700] uppercase no-underline outline-none [transition:background-color_0.15s_ease,color_0.15s_ease] hover:border-[#0e5f9c] hover:bg-[#0e5f9c] hover:text-white max-480:w-full";
export const POP_PAGE = `${POP_LINK} bg-white text-tls-blue`;
export const POP_CONTINUE = `${POP_LINK} bg-tls-blue text-white`;
export const POP_NOTICE =
  "static bottom-0 left-0 order-[-1] mb-[18px] block h-auto w-full rounded-[4px] border-l-[4px] border-l-tls-orange [border-left-style:solid] bg-[#fff6e3] px-[16px] py-[12px] text-center text-[15px] leading-[1.5] font-[400] text-tls-text opacity-100 [transform:none] [transition:all_0.5s_ease] [visibility:inherit]";
export const POP_NOTICE_LINK = "font-[700] text-tls-blue! underline";

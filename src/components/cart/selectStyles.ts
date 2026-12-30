// src/components/cart/selectStyles.ts
// Tailwind class strings of SearchSelect (country / county dropdown with a search box) and the cart "Change address" mini form.
// Two looks: "cart" (36px, 3px corners) and "checkout" (42px, 5px corners, like the other fields).

const ARROW = String.raw`bg-no-repeat [background-image:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2012%2012'%3E%3Cpath%20d='M2.5%204.5%206%208l3.5-3.5'%20fill='none'%20stroke='%23666'%20stroke-width='1.6'%20stroke-linecap='round'%20stroke-linejoin='round'/%3E%3C/svg%3E")] [background-position:right_12px_center] [background-size:12px_12px]`;

export const SS_ROOT = "relative w-full";
export const SS_ROOT_CHECKOUT = "relative z-[20] w-full";
const BTN = `relative box-border block w-full bg-white text-left text-[14px] cursor-pointer ${ARROW}`;
export const ssBtn = (checkout: boolean, open: boolean, account = false) =>
  account
    ? `${BTN} h-[38px] min-h-[36px] rounded-[3px] border-[1px] border-solid py-[5px] pr-[34px] pl-[10px] text-tls-text hover:border-tls-blue! hover:bg-white! hover:text-tls-text! ${open ? "border-tls-blue" : "border-tls-hr"}`
    : checkout
    ? `${BTN} h-[42px] min-h-[42px] rounded-[5px] border-[1px] border-solid py-0 pr-[34px] pl-[14px] text-tls-dim normal-case [box-shadow:none] hover:bg-white hover:text-tls-dim focus:bg-white focus:text-tls-dim ${open ? "border-tls-blue" : "border-tls-hr"}`
    : `${BTN} min-h-[36px] rounded-[3px] border-[1px] border-solid py-[5px] pr-[34px] pl-[10px] text-tls-text hover:border-tls-blue! hover:bg-white! hover:text-tls-text! hover:outline-0 focus:border-tls-blue! focus:bg-white! focus:text-tls-text! focus:outline-0 active:border-tls-blue! active:bg-white! active:text-tls-text! ${open ? "border-tls-blue" : "border-tls-hr"}`;
export const SS_PLACEHOLDER = "text-tls-hint";
export const SS_DROP = "absolute top-full right-0 left-0 z-50 mt-[2px] rounded-[3px] border-[1px] border-tls-blue bg-white [box-shadow:0_4px_12px_rgba(0,0,0,0.15)]";
export const ssSearch = (checkout: boolean) =>
  checkout
    ? "box-border block h-[34px] w-full rounded-[3px] border-[1px] border-tls-silver px-[10px] py-[4px] text-[14px] m-[6px]"
    : "m-[6px] box-border block w-[calc(100%-12px)] rounded-[3px] border-[1px] border-tls-silver px-[8px] py-[6px] text-[14px]";
export const SS_LIST = "m-0 max-h-[220px] list-none overflow-y-auto p-0";
const OPT = "px-[10px] py-[6px] text-left text-[14px]";
export const SS_NONE = `${OPT} cursor-default text-tls-hint`;
export const ssOpt = (hi: boolean, sel: boolean) => `${OPT} cursor-pointer ${hi ? "bg-tls-blue text-white" : "text-tls-text"}${sel && !hi ? " bg-tls-panel" : ""}`;

// cart "Change address" mini form
export const CALC_FORM = "mt-[10px] flex flex-col gap-[6px]";
export const CALC_INPUT = "box-border min-h-[36px] w-full rounded-[3px] border-[1px] border-tls-hr px-[8px] py-[5px] text-[14px]";
export const CALC_BTN = "cursor-pointer self-end rounded-[3px] border-0 bg-tls-blue px-[16px] py-[8px] text-white uppercase";

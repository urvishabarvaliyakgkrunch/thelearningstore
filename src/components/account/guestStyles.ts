// src/components/account/guestStyles.ts
// Tailwind class strings of the GUEST account pages: login + register boxes, lost / reset password form.
// The logged-in account (menu, orders, addresses, details) still uses styles/account.css.

export const BOX = "mx-auto my-0 block max-w-[1320px] px-[20px] pt-[10px] pb-[40px] max-600:pb-[30px]";
export const COLS = "grid grid-cols-[1fr_1fr] [align-items:start] gap-[50px] max-991:grid-cols-[1fr] max-991:gap-[24px]";
export const COL = "float-none box-border w-full border-[1px] border-solid border-tls-border bg-white px-[24px] pt-[28px] pb-[40px]";
export const H2 = "mt-0 mr-0 mb-[15px] ml-0 text-[17px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:relative after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";
export const FORM = "m-0 rounded-[3px] border-[1px] border-solid border-tls-border pt-[28px] pr-[20px] pb-[24px] pl-[20px] text-left";

export type Look = "login" | "lost" | "account";
export const row = (look: Look) =>
  look === "account" ? "mx-0! mt-0! mb-[8px]! float-none! flex w-full! flex-wrap items-start p-0" : `mx-0! mt-0! float-none! block w-full! p-0 ${look === "login" ? "mb-[16px]!" : "mb-[8px]!"}`;
export const label = (look: Look) =>
  look === "account"
    ? "m-0 box-border flex w-[16.6667%] max-w-[16.6667%] items-center pr-[15px] text-[12px] leading-[38px] font-[400] text-tls-text max-760:mb-[6px] max-760:w-full max-760:max-w-full max-760:pr-0 max-760:leading-[1.4]"
    : look === "login"
    ? "mt-0 mr-0 mb-[8px] ml-0 box-border block items-center pr-[15px] text-[12px] leading-[1.4] font-[400] text-tls-text max-760:w-full max-760:max-w-full max-760:pr-0"
    : "m-0 box-border flex items-center pr-[15px] text-[12px] leading-[38px] font-[400] text-tls-text max-760:mb-[6px] max-760:w-full max-760:max-w-full max-760:pr-0 max-760:leading-[1.4]";
export const REQUIRED = "visible font-[400] text-tls-orange! no-underline";
export const HINT = "max-w-full mt-[7px] text-[13px] leading-[1.5] text-tls-text";
export const PASSWORD = "relative block max-760:w-full max-760:max-w-full";
export const passwordWrap = (look: Look) => (look === "account" ? `${PASSWORD} max-w-[83.3333%]` : PASSWORD);
export const eye = (look: Look) => (look === "account" ? EYE.replace("text-tls-text!", "text-tls-ink0! rounded-none") : EYE);
const INPUT =
  "box-border block h-[38px] rounded-[3px] border-[1px] border-solid border-tls-border bg-white py-[8px] text-[14px] leading-[1.4] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] outline-none hover:[box-shadow:0_5px_50px_-10px_rgba(0,0,0,0.05)] focus:border-tls-border focus:[box-shadow:inset_0_0_5px_rgba(0,0,0,0.1)]";
export const INPUT_TEXT = `${INPUT} w-full max-w-full px-[12px]`;
export const INPUT_PASSWORD = `${INPUT} w-full max-w-full pr-[40px] pl-[12px]`;
export const inputClass = (look: Look, password: boolean) =>
  look === "account" ? (password ? INPUT_PASSWORD : `${INPUT} px-[12px] w-[83.3333%] max-w-[83.3333%] max-760:w-full max-760:max-w-full`) : password ? INPUT_PASSWORD : INPUT_TEXT;
export const EYE = "absolute top-0 right-0 m-0 flex h-[38px] w-[40px] cursor-pointer items-center justify-center border-0! bg-transparent! p-0 text-[16px] text-tls-text! hover:[box-shadow:none] hover:bg-none!";
export const submitRow = (mb: string) => `mx-0! mt-[12px]! float-none! block w-full! p-0 ${mb}`;
export const submitBtn = (mt: string) =>
  `float-none ${mt} mr-0 mb-0 ml-0 inline-flex w-full max-w-full cursor-pointer items-center justify-center rounded-[3px] border-none! bg-tls-blue! px-[18px] py-[13px] text-[13px] leading-[1] font-[400] text-white! uppercase no-underline! [font-family:Ubuntu,sans-serif] [transition:background-color_0.15s_ease,border-color_0.15s_ease,box-shadow_0.15s_ease] hover:bg-tls-orange! hover:text-white! hover:outline-none hover:[box-shadow:0_10px_30px_rgba(0,0,0,0.1)] focus:bg-tls-orange! focus:text-white! focus:outline-none focus:[box-shadow:0_10px_30px_rgba(0,0,0,0.1)]`;
export const LOST_P = "mt-[8px] mr-0 mb-0 ml-0";
export const LOST_LINK = "text-[14px] text-tls-orange!";
export const PRIVACY = "mt-0 mr-0 mb-[8px] ml-0 text-[15px] leading-[1.6] text-tls-dim";

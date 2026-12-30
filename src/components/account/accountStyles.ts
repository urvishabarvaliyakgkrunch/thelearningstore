// src/components/account/accountStyles.ts
// Tailwind class strings of the LOGGED-IN account: page frame, side menu, tables, address cards, details / address forms.
// (Guest login / register / lost password = guestStyles.ts.) Old rules: styles/account.css `.woocommerce-account ...`.

// ---------- frame (also used by the guest frame) ----------
export const MAIN = "bg-tls-light text-tls-dim [font-family:Ubuntu,sans-serif]";
export const TITLE =
  "relative mt-0 mr-0 mb-[24px] ml-0 w-full border-b-[1px] border-b-tls-border pt-[8px] pb-[14px] text-[30px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:absolute after:bottom-[-1px] after:left-0 after:block after:h-[2px] after:w-[100px] after:bg-tls-orange after:content-[''] max-600:text-[24px]";
export const WRAP =
  "mx-auto my-0 box-border flex max-w-[1320px] flex-wrap items-start gap-[30px] px-[20px] pt-[10px] pb-[40px] text-tls-dim [font-family:Ubuntu,sans-serif] [&::before]:hidden max-991:flex-col max-600:pb-[30px]";

// ---------- side menu ----------
export const NAV = "m-0 box-border float-none! w-[200px] max-w-full border-0 bg-white px-0 py-[20px] [box-shadow:0_1px_4px_rgba(0,0,0,0.08)] max-991:w-full";
export const NAV_LIST = "m-0 list-none! p-0";
export const NAV_ITEM = "m-0 list-none! border-0 p-0";
const NAV_BASE =
  "flex items-center gap-[12px] border-0 bg-transparent px-[24px] py-[10px] text-[14px] leading-[1.4] font-[400] no-underline! [box-shadow:none] [font-family:Ubuntu,sans-serif] [transition:color_0.2s_ease] hover:text-tls-orange! before:shrink-0 before:grow-0 before:basis-auto before:text-[15px] before:leading-[1] before:font-[400] before:[font-family:inherit] before:content-['→']";
export const navLink = (active: boolean) => `${NAV_BASE} ${active ? "text-tls-orange! before:text-tls-orange" : "text-tls-body! before:text-tls-aaa"}`;
export const LOGOUT = `${NAV_BASE} w-full cursor-pointer rounded-none text-left text-tls-body! before:text-tls-aaa`;
export const CONTENT = "w-[calc(100%-230px)] max-991:w-full max-768:float-none";
export const CONTENT_CARD = "box-border border-[1px] border-solid border-tls-border bg-white px-[28px] py-[24px] max-600:px-[16px] max-600:py-[18px]"; // every page but the dashboard
export const LINK = "text-tls-orange no-underline hover:text-tls-orange hover:underline";

// ---------- tables (orders / order details / downloads) ----------
export const TABLE = "w-full border-collapse border-[1px] border-solid border-tls-border bg-white max-600:overflow-x-auto";
export const TH = "border-[1px] border-solid border-tls-border bg-tls-wash px-[14px] py-[12px] text-left align-middle text-[13px] font-[500] text-tls-text";
export const TD = "border-[1px] border-solid border-tls-border px-[14px] py-[12px] text-left align-middle text-[13px]";
export const H2 = "mt-0 mr-0 mb-[15px] ml-0 text-[17px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:relative after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";
export const TH_ROW = "border-[1px] border-solid border-tls-border px-[14px] py-[12px] text-left align-middle text-[13px]";
export const BTN =
  "mt-[20px] inline-flex w-full cursor-pointer items-center justify-center rounded-[3px] border-none! bg-tls-blue! px-[18px] py-[13px] text-[13px] leading-[1] font-[400] text-white! uppercase no-underline! [font-family:Ubuntu,sans-serif] [transition:background-color_0.15s_ease,border-color_0.15s_ease,box-shadow_0.15s_ease] hover:bg-tls-orange! hover:text-white! hover:outline-none hover:[box-shadow:0_10px_30px_rgba(0,0,0,0.1)] focus:bg-tls-orange! focus:text-white! focus:outline-none";

// ---------- order addresses (billing / shipping side by side) ----------
export const COLUMNS = "mt-[8px] grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[24px] [&::before]:hidden";
export const COLUMN = "float-none m-0 w-auto";
export const COLUMN_TITLE = "mr-0 mb-[15px] ml-0 text-[17px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:relative after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";
export const ADDRESS_TEXT = "mt-0 mr-0 ml-0 min-h-[140px] bg-white text-[15px] leading-[1.8]";
export const CONTACT = "mt-[6px] mr-0 ml-0 flex items-center gap-[8px]";
export const CONTACT_ICON = "shrink-0 grow-0 basis-auto text-tls-muted";

// ---------- address cards ----------
export const ADDRESSES = "mt-[20px] mr-0 mb-0 ml-0 grid grid-cols-[1fr_1fr] gap-[40px] [&::before]:hidden [&::after]:hidden max-767:grid-cols-[1fr] max-767:gap-[20px]";
export const CARD = "float-none box-border w-auto max-w-none border-[1px] border-solid border-tls-border bg-white p-[20px]";
export const CARD_TITLE = "block";
export const CARD_H3 = "float-left mt-0 mr-0 mb-[25px] ml-0 text-[16px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:relative after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";
export const CARD_EDIT = "float-right mt-0 mr-0 mb-[10px] ml-0 block text-right text-[15px] text-tls-orange no-underline hover:text-tls-orange hover:underline";
export const CARD_ADDRESS = "leading-[1.6] italic";

// ---------- forms (account details, edit address) ----------
export const FIELDSET = "mt-[24px] mr-0 mb-0 ml-0 border-0 p-0";
export const LEGEND = "mt-0 mr-0 mb-[15px] ml-0 block w-full p-0 text-[17px] leading-[1.2] font-[400] text-tls-text [font-family:Ubuntu,sans-serif] after:mt-[10px] after:block after:h-[1px] after:w-[50px] after:bg-tls-orange after:content-['']";

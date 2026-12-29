// src/components/shop/shopStyles.ts
// Tailwind class strings of the shop page parts (same look as the WP theme kg-custom / kg-custom-2 CSS)

// Grid / list switch button (black when chosen, like WP)
const VIEW_BTN = "inline-flex h-[22px] w-[22px] items-center justify-center border-0! border-none! border-current! bg-transparent! bg-none! p-0! [box-shadow:none]! hover:text-black! focus:text-black!";
export const viewBtn = (active: boolean) => (active ? `${VIEW_BTN} text-black!` : `${VIEW_BTN} text-[#222222]!`);
export const VIEW_ICON = "flex h-[16px] w-[16px] items-center justify-center leading-[0] [&_svg]:block [&_svg]:h-[16px] [&_svg]:w-[16px] [&_svg]:fill-tls-text";

// Sort / Show controls
export const CONTROL = "inline-flex items-stretch gap-[5px] max-767:shrink max-767:grow max-767:basis-auto";
export const CONTROL_LABEL = "inline-flex items-center rounded-[3px] bg-tls-panel bg-none px-[10px] py-[5px] text-[12px] leading-[1.5] whitespace-nowrap text-tls-dim";
const SELECT = [
  "m-0 h-[34px] cursor-pointer overflow-hidden rounded-[3px] border-[1px] border-solid border-tls-border bg-white pt-[5px] pr-[20px] pb-[5px] pl-[10px] text-[12px] leading-[1.2] text-ellipsis whitespace-nowrap text-tls-text [appearance:none]",
  "[box-shadow:none]! [background-image:linear-gradient(120deg,#fff0_63%,var(--background-color,#fff)_63%),linear-gradient(-120deg,currentColor_63%,#fff0_63%)]! [background-position-x:calc(100%_-_4px)]! [background-position-y:center]! [background-repeat:no-repeat]! [background-size:15px_6px]!",
  "focus:border-[1px] focus:border-solid focus:border-tls-border focus-visible:outline-0 max-767:w-full max-767:min-w-0",
].join(" ");
export const SELECT_SORT = `${SELECT} min-w-[140px]`;
export const SELECT_SHOW = `${SELECT} min-w-[70px]`;

// Page layout: filter column (260px) + products, one column from 900px down. kg-shop-layout* classes stay as hooks for the card CSS.
const LAYOUT = "kg-shop-layout order-[3] mx-auto my-0 grid w-full max-w-[1320px]! [align-items:start] gap-0 px-[20px] py-0 max-900:grid-cols-[1fr]";
export const shopLayout = (sidebar: boolean) =>
  sidebar ? `${LAYOUT} grid-cols-[minmax(260px,260px)_minmax(0px,1fr)]` : `kg-shop-layout--no-sidebar ${LAYOUT} grid-cols-[minmax(0px,1fr)]`;
export const SIDEBAR = "kg-shop-layout__sidebar relative top-0 flex flex-col gap-[10px] pr-[30px] pb-[30px] max-900:static max-900:pr-0 max-900:pb-0";
// Products column: a grey line on its left when there is a sidebar (brand / colour pages have none)
const MAIN_PHONE = "max-900:border-l-0! max-900:border-l-current! max-900:[border-left-style:none]! max-900:pl-0!";
export const shopMain = (sidebar: boolean) =>
  sidebar ? `kg-shop-layout__main min-w-0 border-l-[1px] [border-left-style:solid] border-l-tls-border pl-[30px] ${MAIN_PHONE}` : `kg-shop-layout__main ${MAIN_PHONE}`;

// src/components/product/productCartStyles.ts
// Tailwind class strings of the product page buying area: quantity box, Add to cart, wishlist / compare row, share icons.
// Old rules: styles/product.css `.single-product .product .summary form.cart ...`, `.kg-sp-inline-actions`, `.kg-sp-share`.

// Under 992px the form sticks to the bottom of the screen (mobile buy bar)
export const CART_FORM =
  "mx-0! mt-0! mb-[12px]! flex items-stretch gap-[8px] border-0 p-0 max-992:fixed max-992:bottom-[-14px] max-992:left-0 max-992:z-[99] max-992:w-full max-992:bg-white max-992:py-[20px] max-767:flex-wrap";
export const QTY_BOX = "relative m-0! mr-[10px]! box-border inline-flex shrink-0 grow-0 basis-auto items-stretch border-[1px] border-tls-placeholder bg-white";
export const QTY_INPUT =
  "m-0 h-[40px] w-[52px] [appearance:textfield] rounded-none border-0! bg-white px-[4px] py-0 text-center text-[15px] text-tls-text [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:hidden [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:hidden [&::-webkit-outer-spin-button]:[-webkit-appearance:none] max-992:w-fit! max-992:flex-[0]!";
export const QTY_NAV = "flex w-[22px] shrink-0 flex-col border-l-[1px] border-l-tls-placeholder";
const NAV_BTN =
  "m-0 flex flex-[1_1_50%] cursor-pointer items-center justify-center rounded-none border-0 bg-tls-panel p-0 leading-[1] text-tls-empty hover:bg-tls-border hover:text-tls-text";
export const QTY_UP = NAV_BTN;
export const QTY_DOWN = `${NAV_BTN} border-t-[1px]! border-t-tls-placeholder`;
export const QTY_ARROW = "block h-[10px] w-[10px] fill-current";
export const ADD_BTN =
  String.raw`ml-[8px] inline-flex! min-h-[43px] flex-auto items-center justify-center gap-[8px] rounded-[2px]! border-0! bg-tls-buy! px-[24px]! py-0! text-[14px]! font-[700]! tracking-[0.02em] text-white! uppercase before:text-[14px] before:leading-[1] before:font-[900] before:content-['\f07a'] before:[font-family:'Font_Awesome_6_Free'] hover:bg-tls-orange! max-992:w-fit! max-992:flex-[0]!`;

// Out of stock: the same button, light blue, not clickable (WP: disabled single_add_to_cart_button)
export const OOS_BTN = `${ADD_BTN} cursor-not-allowed! bg-tls-buy-off! hover:bg-tls-buy-off!`;

// Wishlist + compare row (button classes go into WishlistButton / CompareButton, icon styles via [&_.x] on the button)
export const ACTIONS = "mx-0 mt-[12px] mb-[15px] flex flex-wrap items-center gap-[18px] pt-[2px] max-767:gap-[14px]";
export const ACTION_ITEM = "group/act flex items-center gap-[5px]";
export const ACTION_TEXT = "text-[12px] font-[400] text-tls-grey group-hover/act:text-tls-orange";
const ACTION_BTN =
  "inline-flex! items-center gap-[7px] border-0! bg-transparent! p-0! text-[13px]! leading-[1.2] font-[400]! text-tls-sky! no-underline! [box-shadow:none]! hover:text-tls-amber!";
export const WISH_BTN = `${ACTION_BTN} [&_.woosw-btn-icon]:inline-flex [&_.woosw-btn-icon]:h-[16px] [&_.woosw-btn-icon]:w-[16px] [&_.woosw-btn-icon]:items-center [&_.woosw-btn-icon]:justify-center [&_.woosw-btn-icon]:text-tls-amber [&_.woosw-btn-icon::before]:text-[15px] [&_.woosw-btn-icon::before]:text-tls-amber`;
export const COMPARE_BTN = `${ACTION_BTN} [&_.addonify-cp-icon]:inline-flex [&_.addonify-cp-icon]:h-[16px] [&_.addonify-cp-icon]:w-[16px] [&_.addonify-cp-icon]:items-center [&_.addonify-cp-icon]:justify-center [&_.addonify-cp-icon]:rounded-[50%] [&_.addonify-cp-icon]:border-[1px] [&_.addonify-cp-icon]:border-tls-blue [&_.addonify-cp-icon]:p-[2px] [&_.addonify-cp-icon]:text-tls-blue [&_.addonify-cp-icon_svg]:h-[14px] [&_.addonify-cp-icon_svg]:w-[14px] [&_.addonify-cp-icon_svg]:fill-current`;

// Share icons (AddToAny look: 32px square, white glyph on blue)
export const SHARE = "mx-0 mt-0 mb-[18px] inline-block leading-[32px]";
export const SHARE_LINK = "group/share float-left m-0 mr-[4px] block h-[32px] w-[32px] p-0 no-underline!";
export const SHARE_ICON =
  "box-border block h-[32px]! w-[32px]! overflow-hidden rounded-[3px] bg-tls-buy! align-middle leading-[32px]! group-hover/share:bg-tls-buy-dark!";
export const SHARE_SVG = "block h-[32px] w-[32px]";

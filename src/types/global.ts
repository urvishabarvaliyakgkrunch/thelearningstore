// src/types/global.ts
export type GlobalContent = {
  logo: { src: string; alt: string };
  topBar: { phoneText: string; phoneHref: string; links: { title: string; href: string }[] };
  footer: {
    logo: string;
    address: string;
    phone: string;
    phoneHref: string;
    deliveryText: string;
    socials: { name: string; href: string; icon: string }[];
    payments: { name: string; icon: string }[];
    newsletterTitle: string;
    newsletterText: string;
    copyright: string;
  };
};

export type MenuLink = { name: string; href: string };
export type SiteMenus = { right: MenuLink[]; footer: { title: string; links: MenuLink[] }[] };

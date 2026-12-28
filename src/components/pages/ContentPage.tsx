// src/components/pages/ContentPage.tsx
import { optimizeHtmlImages } from "@/lib/htmlImages";
import Image from "next/image";
import { wpImage } from "@/lib/wpUrl";
import PageFrame from "./PageFrame";

type Props = { slug: string; title: string; html: string; heading?: string; image?: string };

// About Us / Delivery / Privacy / Terms: WP page content (HTML from the editor) inside the theme shell
export default function ContentPage({ slug, title, html, heading, image }: Props) {
  const isAbout = slug === "about-us";
  const p = isAbout ? "tls-about-us" : "tls-policy";
  return (
    <PageFrame prefix={p} title={title} crumbs={[{ name: title, href: `/${slug}/` }]}>
      <div className={`${p}__body`}>
        {isAbout && heading && <h2 className="tls-about-us__heading">{heading}</h2>}
        {isAbout && image && (
          <p className="tls-about-us__image-wrap">
            <Image className="tls-about-us__image" src={wpImage(image)} alt={title} width={1200} height={600} sizes="(max-width: 1320px) 100vw, 1280px" preload fetchPriority="high" />
          </p>
        )}
        {/* Trusted HTML from our own WordPress editor */}
        <div className="content" dangerouslySetInnerHTML={{ __html: optimizeHtmlImages(html) }} />
      </div>
    </PageFrame>
  );
}

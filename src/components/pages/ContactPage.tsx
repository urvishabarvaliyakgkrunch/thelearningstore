// src/components/pages/ContactPage.tsx
import Image from "next/image";
import Link from "@/components/layout/SkelLink";
import { PhoneBoxIcon, PinIcon } from "./ContactIcons";
import ContactForm from "./ContactForm";
import { getContactSettings } from "@/lib/wpContactPage";
import { getGlobal } from "@/lib/wpGlobal";
import { wpImage } from "@/lib/wpUrl";


// Address + phone come from the WP options page "Global Header Footer" (same as the footer; cached, tags global/footer).
// Block titles + icons come from the ACF group "Contact Page" on the WP page (src/lib/wpContactPage.ts); no icon uploaded = built-in SVG.
// The map is Google's embed of that address, so it follows the address when it changes in WP.
export default async function ContactPage() {
  const [{ footer }, c] = await Promise.all([getGlobal(), getContactSettings()]);
  const lines = footer.address.split(/[,\n]/).map((l) => l.trim()).filter(Boolean);
  const map = `https://maps.google.com/maps?q=${encodeURIComponent(`The Learning Store, ${footer.address}`)}&output=embed`;
  return (
    <main id="content" className="site-main tls-contact">
      <div className="tls-contact__wrapper">
        <nav className="kg-shop-breadcrumb" aria-label="Breadcrumb">
          <div className="kg-shop-breadcrumb__wrap">
            <span className="kg-shop-breadcrumb__item"><Link href="/">Home</Link></span>
            <span className="kg-shop-breadcrumb__sep" aria-hidden="true">→</span>
            <span className="kg-shop-breadcrumb__item">Contact Us</span>
          </div>
        </nav>
        <section className="kg-contact-section-main">
          <div className="kg-contact-wrapper">
            <div className="kg-contact-map">
              <iframe src={map} width="100%" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="The Learning Store location" />
            </div>
            <div className="kg-contact-information">
              <div className="kg-info-grid">
                <div className="kg-info-content">
                  <div className="kg-info-block">
                    <div className="kg-icon">{c.addressIcon ? <Image src={wpImage(c.addressIcon)} alt="" width={64} height={64} unoptimized={c.addressIcon.endsWith(".svg")} /> : <PinIcon />}</div>
                    <div className="kg-info-content-inner">
                      {c.addressTitle && <h5>{c.addressTitle}</h5>}
                      <p>{lines.map((l, i) => <span key={i}>{l}{i < lines.length - 1 ? ", " : ""}{i < lines.length - 1 && <br />}</span>)}</p>
                    </div>
                  </div>
                  <div className="kg-info-block">
                    <div className="kg-icon">{c.phoneIcon ? <Image src={wpImage(c.phoneIcon)} alt="" width={64} height={64} unoptimized={c.phoneIcon.endsWith(".svg")} /> : <PhoneBoxIcon />}</div>
                    <div className="kg-info-content-inner">
                      {c.phoneTitle && <h5>{c.phoneTitle}</h5>}
                      <p>Tel: <a href={footer.phoneHref}>{footer.phone}</a></p>
                    </div>
                  </div>
                </div>
                <div className="kg-contact-form">
                  {c.formTitle && <h3 className="kg-contact-form-title">{c.formTitle}</h3>}
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

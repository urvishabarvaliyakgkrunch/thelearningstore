// src/components/pages/ContactPage.tsx
import Link from "next/link";
import { PhoneBoxIcon, PinIcon } from "./ContactIcons";
import ContactForm from "./ContactForm";

const MAP =
  "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d4926.521467372183!2d-8.509959!3d51.874453!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x484490616e78b689%3A0xdbda638c555449d4!2sThe%20Learning%20Store!5e0!3m2!1sen!2spl!4v1711408896584!5m2!1sen!2spl";

export default function ContactPage() {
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
              <iframe src={MAP} width="100%" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="The Learning Store location" />
            </div>
            <div className="kg-contact-information">
              <div className="kg-info-grid">
                <div className="kg-info-content">
                  <div className="kg-info-block">
                    <div className="kg-icon"><PinIcon /></div>
                    <div className="kg-info-content-inner">
                      <h5>Store Address</h5>
                      <p>Unit 14 Westlink Business Park, <br />Sarsfield Road, <br />Wilton, <br />Cork, <br />T12K304</p>
                    </div>
                  </div>
                  <div className="kg-info-block">
                    <div className="kg-icon"><PhoneBoxIcon /></div>
                    <div className="kg-info-content-inner">
                      <h5>Call Us</h5>
                      <p>Tel: 021 4346299</p>
                    </div>
                  </div>
                </div>
                <div className="kg-contact-form">
                  <h3 className="kg-contact-form-title">Leave Us a Message</h3>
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

import type { PublicHomeData } from "@/server/services/public-content";
import Image from "next/image";
import { SiteHeader } from "./sections/site-header";
import { SiteFooter } from "./sections/site-footer";
import { ContactForm } from "./contact-form";
import "./contact-page.css";

export function ContactPage({ content }: { content: PublicHomeData }) {
  const event = content.event;
  return <><SiteHeader /><main className="contact-page">
    <section className="contact-intro"><h1>Contact Us</h1><p>Let’s keep the conversation going. Whether you have a question, an idea to share, or simply want to connect, we’d love to hear from you.</p></section>
    <div className="contact-hero-art" aria-hidden="true" />
    <section className="contact-content">
      <div className={`contact-information${content.contactPhotoUrl ? " has-photo" : ""}`}>
        {content.contactPhotoUrl ? <Image className="contact-information-photo" src={content.contactPhotoUrl} alt="" width={1200} height={1400} unoptimized /> : null}
        <div><h2>Contact<br />Information</h2><p>Say something to start a conversation.</p><address>
          {event?.phone ? <a href={`tel:${event.phone}`}><span aria-hidden="true">☎</span>{event.phone}</a> : null}
          {event?.email ? <a href={`mailto:${event.email}`}><span aria-hidden="true">✉</span>{event.email}</a> : null}
          {event?.address || event?.venue ? <span><i aria-hidden="true">⌖</i>{[event.address, event.venue].filter(Boolean).join(", ")}</span> : null}
        </address></div>
      </div>
      <div className="contact-form-column"><h2>Reach out to<br />TEDx Awka</h2><p>Need Assistance? Reach out to us</p><ContactForm /></div>
    </section>
  </main><SiteFooter content={content} /></>;
}

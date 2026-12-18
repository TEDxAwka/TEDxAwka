import type { PublicHomeData } from "@/server/services/public-content";
import { SiteHeader } from "./sections/site-header";
import { HeroSection } from "./sections/hero-section";
import { IntroSection } from "./sections/intro-section";
import { SpeakersSection } from "./sections/speakers-section";
import { ProgrammeSection } from "./sections/programme-section";
import { TicketsSection } from "./sections/tickets-section";
import { SponsorsSection } from "./sections/sponsors-section";
import { FaqSection } from "./sections/faq-section";
import { SiteFooter } from "./sections/site-footer";

export function LandingPage({ content }: { content: PublicHomeData }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <HeroSection event={content.event} />
        <IntroSection event={content.event} />
        <SpeakersSection speakers={content.speakers} />
        <ProgrammeSection event={content.event} sessions={content.sessions} />
        <TicketsSection tickets={content.tickets} />
        <SponsorsSection sponsors={content.sponsors} />
        <FaqSection faqs={content.faqs} />
      </main>
      <SiteFooter content={content} />
    </>
  );
}

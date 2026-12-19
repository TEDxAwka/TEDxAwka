import type { Metadata } from "next";
import { SiteHeader } from "@/components/public/sections/site-header";
import { SiteFooter } from "@/components/public/sections/site-footer";
import { TicketsSection } from "@/components/public/sections/tickets-section";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicHomeData();
  return {
    title: `Tickets | ${content.event?.name ?? "TEDxAwka"}`,
    description: `Explore ticket options and registration for ${content.event?.name ?? "TEDxAwka"}.`,
  };
}

export default async function TicketsPage() {
  const content = await getPublicHomeData();
  return (
    <>
      <SiteHeader />
      <main>
        <TicketsSection tickets={content.tickets} event={content.event} standalone />
      </main>
      <SiteFooter content={content} />
    </>
  );
}

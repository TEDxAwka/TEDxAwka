import type { Metadata } from "next";
import { SiteHeader } from "@/components/public/sections/site-header";
import { SiteFooter } from "@/components/public/sections/site-footer";
import { ProgrammeSection } from "@/components/public/sections/programme-section";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicHomeData();
  return { title: `Programme | ${content.event?.name ?? "TEDxAwka"}`, description: content.tedxProgrammeDescription || `Event programme and session schedule for ${content.event?.name ?? "TEDxAwka"}.` };
}

export default async function ProgrammePage() {
  const content = await getPublicHomeData();
  return <><SiteHeader /><main><ProgrammeSection event={content.event} sessions={content.sessions} description={content.tedxProgrammeDescription} standalone /></main><SiteFooter content={content} /></>;
}

import type { Metadata } from "next";
import { getPublicHomeData } from "@/server/services/public-content";
import { LandingPage } from "@/components/public/landing-page";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { event, seoTitle, seoDescription } = await getPublicHomeData();
  return {
    title: seoTitle || event?.name || "Home",
    description: seoDescription || (event ? [event.heroSubtitle, event.venue].filter(Boolean).join(" · ") : undefined),
  };
}

export default async function HomePage() {
  const content = await getPublicHomeData();
  return <LandingPage content={content} />;
}

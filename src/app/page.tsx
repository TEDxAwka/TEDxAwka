import type { Metadata } from "next";
import { getPublicHomeData } from "@/server/services/public-content";
import { LandingPage } from "@/components/public/landing-page";

export async function generateMetadata(): Promise<Metadata> {
  const { event } = await getPublicHomeData();
  return {
    title: event?.name ?? "Home",
    description: event ? [event.heroSubtitle, event.venue].filter(Boolean).join(" · ") : undefined,
  };
}

export default async function HomePage() {
  const content = await getPublicHomeData();
  return <LandingPage content={content} />;
}

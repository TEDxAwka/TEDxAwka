import type { Metadata } from "next";
import { AboutPage } from "@/components/public/about-page";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicHomeData();
  return { title: `About | ${content.event?.name ?? "TEDxAwka"}`, description: content.aboutIntro || content.event?.description };
}

export default async function AboutRoute() {
  const content = await getPublicHomeData();
  return <AboutPage content={content} />;
}

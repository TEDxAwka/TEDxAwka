import type { Metadata } from "next";
import { SiteHeader } from "@/components/public/sections/site-header";
import { SiteFooter } from "@/components/public/sections/site-footer";
import { NewsPage } from "@/components/public/news-page";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicHomeData();
  return { title: `News & Updates | ${content.event?.name ?? "TEDxAwka"}`, description: `Latest stories and event updates from ${content.event?.name ?? "TEDxAwka"}.` };
}

export default async function PublicNewsPage() {
  const content = await getPublicHomeData();
  return <><SiteHeader /><NewsPage posts={content.posts} /><SiteFooter content={content} /></>;
}

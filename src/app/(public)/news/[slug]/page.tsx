import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/public/sections/site-header";
import { SiteFooter } from "@/components/public/sections/site-footer";
import { NewsArticle } from "@/components/public/news-page";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ slug }, content] = await Promise.all([params, getPublicHomeData()]);
  const post = content.posts.find((item) => item.slug === slug);
  if (!post) return { title: `Story not found | ${content.event?.name ?? "TEDxAwka"}` };
  return { title: `${post.title} | ${content.event?.name ?? "TEDxAwka"}`, description: post.excerpt || `${post.title} from ${content.event?.name ?? "TEDxAwka"}.`, openGraph: { title: post.title, description: post.excerpt, images: post.coverImageUrl ? [post.coverImageUrl] : undefined, type: "article", publishedTime: post.publishedAt } };
}

export default async function PublicNewsArticlePage({ params }: PageProps) {
  const [{ slug }, content] = await Promise.all([params, getPublicHomeData()]);
  const post = content.posts.find((item) => item.slug === slug);
  if (!post) notFound();
  return <><SiteHeader /><NewsArticle post={post} /><SiteFooter content={content} /></>;
}

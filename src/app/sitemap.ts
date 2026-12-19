import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getPublicHomeData();
  const baseUrl = env.AUTH_URL.replace(/\/$/, "");
  const routes = ["", "/about", "/programme", "/tickets", "/news", "/contact"];
  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
  return pages.concat(content.posts.map((post) => ({
    url: `${baseUrl}/news/${encodeURIComponent(post.slug)}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  })));
}

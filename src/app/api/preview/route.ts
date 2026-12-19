import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/server/auth/config";
import { sanitizePostPreview } from "@/server/services/admin-posts";

const previewSchema = z.object({
  title: z.string().trim().max(220),
  category: z.string().trim().max(120),
  excerpt: z.string().trim().max(500),
  coverImageUrl: z.union([z.literal(""), z.string().url()]),
  bodyJson: z.string().max(200_000),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Sign in to preview content." }, { status: 401 });
  if (session.user.role !== "admin" && session.user.role !== "editor") {
    return NextResponse.json({ error: "You do not have permission to preview content." }, { status: 403 });
  }

  try {
    const input = previewSchema.parse(await request.json());
    if (input.coverImageUrl && new URL(input.coverImageUrl).protocol !== "https:") {
      return NextResponse.json({ error: "Cover image URL must use HTTPS." }, { status: 400 });
    }
    const { html } = sanitizePostPreview(input.bodyJson);
    return NextResponse.json({ title: input.title, category: input.category, excerpt: input.excerpt, coverImageUrl: input.coverImageUrl, html });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Article preview could not be prepared.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

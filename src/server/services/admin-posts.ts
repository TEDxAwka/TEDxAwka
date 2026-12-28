import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { PostModel } from "@/server/db/models/post";
import { UserModel } from "@/server/db/models/user";
import { sanitizePostContent } from "@/lib/sanitize-post";

const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const inputSchema = z.object({ id: z.union([idSchema, z.literal("")]), title: z.string().trim().min(1).max(220), slug: z.string().trim().min(1).max(220).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), category: z.string().trim().max(120), excerpt: z.string().trim().max(500), coverImageUrl: z.union([z.literal(""), z.string().url()]), bodyJson: z.string().max(200_000), sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published", "archived"]) });

export type AdminPost = { id: string; title: string; slug: string; category: string; excerpt: string; coverImageUrl: string; author: string; updatedAt: string; bodyJson: string; status: "draft" | "published" | "archived"; sortOrder: number };

export async function getAdminPosts(): Promise<AdminPost[]> {
  await connectToDatabase();
  const posts = await PostModel.find().sort({ updatedAt: -1, sortOrder: 1 }).lean();
  const authorIds = [...new Set(posts.flatMap((post) => post.authorId ? [post.authorId.toString()] : []))].map((id) => new Types.ObjectId(id));
  const users = authorIds.length ? await UserModel.find({ _id: { $in: authorIds } }).select({ name: 1 }).lean() : [];
  const names = new Map(users.map((user) => [user._id.toString(), user.name]));
  return posts.map((post) => ({ id: post._id.toString(), title: post.title, slug: post.slug, category: post.category ?? "—", excerpt: post.excerpt ?? "", coverImageUrl: post.coverImageUrl ?? "", author: post.authorId ? names.get(post.authorId.toString()) ?? "Admin" : "Admin", updatedAt: post.publishedAt ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(post.publishedAt) : "—", bodyJson: JSON.stringify(post.bodyJson ?? { type: "doc", content: [] }), status: post.status, sortOrder: post.sortOrder }));
}

export async function saveAdminPost(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  const sanitized = sanitizePostContent(input.bodyJson);
  if (input.coverImageUrl && new URL(input.coverImageUrl).protocol !== "https:") throw new Error("Cover image URL must use HTTPS.");
  await connectToDatabase();
  const existing = input.id ? await PostModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That article no longer exists. Refresh and try again.");
  const update = { authorId: new Types.ObjectId(actorId), title: input.title, slug: input.slug.toLowerCase(), category: input.category || undefined, excerpt: input.excerpt || undefined, coverImageUrl: input.coverImageUrl || undefined, bodyJson: sanitized.json, bodyHtml: sanitized.html, publishedAt: input.status === "published" ? existing?.publishedAt ?? new Date() : existing?.publishedAt, status: input.status, sortOrder: input.sortOrder };
  const saved = existing ? await PostModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await PostModel.create(update);
  if (!saved) throw new Error("The article could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "archived" ? "post.archived" : input.status === "published" ? (existing ? "post.updated_and_published" : "post.created_and_published") : (existing ? "post.saved_draft" : "post.created_draft"), entityType: "post", entityId: saved._id.toString(), before: existing ? { title: existing.title, slug: existing.slug, status: existing.status } : undefined, after: { title: saved.title, slug: saved.slug, status: saved.status } });
  return saved._id.toString();
}

export function sanitizePostPreview(rawBodyJson: string): { html: string } {
  return { html: sanitizePostContent(rawBodyJson).html };
}

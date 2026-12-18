import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { PostModel } from "@/server/db/models/post";
import { UserModel } from "@/server/db/models/user";

const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const inputSchema = z.object({ id: z.union([idSchema, z.literal("")]), title: z.string().trim().min(1).max(220), slug: z.string().trim().min(1).max(220).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), category: z.string().trim().max(120), excerpt: z.string().trim().max(500), coverImageUrl: z.union([z.literal(""), z.string().url()]), bodyJson: z.string().max(200_000), sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published"]) });

export type AdminPost = { id: string; title: string; slug: string; category: string; excerpt: string; coverImageUrl: string; author: string; updatedAt: string; bodyJson: string; status: "draft" | "published" | "archived"; sortOrder: number };

export async function getAdminPosts(): Promise<AdminPost[]> {
  await connectToDatabase();
  const posts = await PostModel.find().sort({ updatedAt: -1, sortOrder: 1 }).lean();
  const authorIds = [...new Set(posts.flatMap((post) => post.authorId ? [post.authorId.toString()] : []))].map((id) => new Types.ObjectId(id));
  const users = authorIds.length ? await UserModel.find({ _id: { $in: authorIds } }).select({ name: 1 }).lean() : [];
  const names = new Map(users.map((user) => [user._id.toString(), user.name]));
  return posts.map((post) => ({ id: post._id.toString(), title: post.title, slug: post.slug, category: post.category ?? "—", excerpt: post.excerpt ?? "", coverImageUrl: post.coverImageUrl ?? "", author: post.authorId ? names.get(post.authorId.toString()) ?? "Admin" : "Admin", updatedAt: post.updatedAt ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(post.updatedAt) : "—", bodyJson: JSON.stringify(post.bodyJson ?? { type: "doc", content: [] }), status: post.status, sortOrder: post.sortOrder }));
}

export async function saveAdminPost(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  let document: unknown;
  try { document = JSON.parse(input.bodyJson); } catch { throw new Error("Article content is not valid editor data."); }
  const sanitized = sanitizeDocument(document);
  if (input.coverImageUrl && new URL(input.coverImageUrl).protocol !== "https:") throw new Error("Cover image URL must use HTTPS.");
  await connectToDatabase();
  const existing = input.id ? await PostModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That article no longer exists. Refresh and try again.");
  const update = { authorId: new Types.ObjectId(actorId), title: input.title, slug: input.slug.toLowerCase(), category: input.category || undefined, excerpt: input.excerpt || undefined, coverImageUrl: input.coverImageUrl || undefined, bodyJson: sanitized.json, bodyHtml: sanitized.html, publishedAt: input.status === "published" ? existing?.publishedAt ?? new Date() : existing?.publishedAt, status: input.status, sortOrder: input.sortOrder };
  const saved = existing ? await PostModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await PostModel.create(update);
  if (!saved) throw new Error("The article could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "published" ? (existing ? "post.updated_and_published" : "post.created_and_published") : (existing ? "post.saved_draft" : "post.created_draft"), entityType: "post", entityId: saved._id.toString(), before: existing ? { title: existing.title, slug: existing.slug, status: existing.status } : undefined, after: { title: saved.title, slug: saved.slug, status: saved.status } });
  return saved._id.toString();
}

type SafeNode = { type: string; text?: string; attrs?: Record<string, string>; marks?: Array<{ type: string; attrs?: Record<string, string> }>; content?: SafeNode[] };

function sanitizeDocument(input: unknown): { json: SafeNode; html: string } {
  if (!input || typeof input !== "object" || (input as { type?: unknown }).type !== "doc") throw new Error("Article content must be a valid rich-text document.");
  let visited = 0;
  const cleanNode = (node: unknown, depth: number): SafeNode | null => {
    if (!node || typeof node !== "object" || depth > 12 || visited++ > 1500) return null;
    const source = node as { type?: unknown; text?: unknown; content?: unknown; marks?: unknown; attrs?: unknown };
    if (typeof source.type !== "string") return null;
    if (source.type === "text") {
      if (typeof source.text !== "string") return null;
      const marks = Array.isArray(source.marks) ? source.marks.map(cleanMark).filter((mark): mark is NonNullable<typeof mark> => mark !== null) : [];
      return { type: "text", text: source.text.slice(0, 20_000), ...(marks.length ? { marks } : {}) };
    }
    const allowed = ["doc", "paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "hardBreak"];
    if (!allowed.includes(source.type)) return null;
    const attrs: Record<string, string> = {};
    if (source.type === "heading" && source.attrs && typeof source.attrs === "object") {
      const level = (source.attrs as { level?: unknown }).level;
      if (level === 2 || level === 3) attrs.level = String(level); else return null;
    }
    const content = Array.isArray(source.content) ? source.content.map((child) => cleanNode(child, depth + 1)).filter((child): child is SafeNode => child !== null) : [];
    return { type: source.type, ...(Object.keys(attrs).length ? { attrs } : {}), ...(content.length ? { content } : {}) };
  };
  const root = cleanNode(input, 0);
  if (!root || root.type !== "doc") throw new Error("Article content could not be sanitized.");
  return { json: root, html: renderNode(root) };
}

function cleanMark(mark: unknown): SafeNode["marks"][number] | null {
  if (!mark || typeof mark !== "object" || typeof (mark as { type?: unknown }).type !== "string") return null;
  const source = mark as { type: string; attrs?: { href?: unknown } };
  if (["bold", "italic", "strike", "code"].includes(source.type)) return { type: source.type };
  if (source.type === "link" && typeof source.attrs?.href === "string") {
    try { const url = new URL(source.attrs.href); if (url.protocol === "https:" || url.protocol === "http:") return { type: "link", attrs: { href: url.toString() } }; } catch { return null; }
  }
  return null;
}

function renderNode(node: SafeNode): string {
  if (node.type === "text") {
    let html = escapeHtml(node.text ?? "");
    for (const mark of node.marks ?? []) {
      const tag = ({ bold: "strong", italic: "em", strike: "s", code: "code", link: "a" } as Record<string, string>)[mark.type];
      if (tag === "a") html = "<a href=\"" + escapeHtml(mark.attrs?.href ?? "") + "\" rel=\"nofollow noopener\">" + html + "</a>";
      else if (tag) html = "<" + tag + ">" + html + "</" + tag + ">";
    }
    return html;
  }
  const children = (node.content ?? []).map(renderNode).join("");
  if (node.type === "doc") return children;
  if (node.type === "heading") return "<h" + (node.attrs?.level ?? "2") + ">" + children + "</h" + (node.attrs?.level ?? "2") + ">";
  const tags: Record<string, string> = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", horizontalRule: "hr", hardBreak: "br" };
  const tag = tags[node.type];
  return tag === "hr" || tag === "br" ? "<" + tag + ">" : tag ? "<" + tag + ">" + children + "</" + tag + ">" : "";
}

function escapeHtml(value: string): string { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

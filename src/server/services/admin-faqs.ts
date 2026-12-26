import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { FaqModel } from "@/server/db/models/faq";
import { writeAuditLog } from "@/server/services/audit";

const inputSchema = z.object({ id: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")]), question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(5000), sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published", "archived"]) });
export type AdminFaq = { id: string; question: string; answer: string; status: "draft" | "published" | "archived"; sortOrder: number };

export async function getAdminFaqs(): Promise<AdminFaq[]> {
  await connectToDatabase();
  const faqs = await FaqModel.find().sort({ sortOrder: 1 }).lean();
  return faqs.map((faq) => ({ id: faq._id.toString(), question: faq.question, answer: faq.answer, status: faq.status, sortOrder: faq.sortOrder }));
}

export async function saveAdminFaq(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  await connectToDatabase();
  const existing = input.id ? await FaqModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That FAQ no longer exists.");
  const update = { question: input.question, answer: input.answer, sortOrder: input.sortOrder, status: input.status };
  const saved = existing ? await FaqModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await FaqModel.create(update);
  if (!saved) throw new Error("The FAQ could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "archived" ? "faq.archived" : input.status === "published" ? (existing ? "faq.updated_and_published" : "faq.created_and_published") : (existing ? "faq.saved_draft" : "faq.created_draft"), entityType: "faq", entityId: saved._id.toString(), before: existing ? { question: existing.question, status: existing.status } : undefined, after: { question: saved.question, status: saved.status } });
  return saved._id.toString();
}

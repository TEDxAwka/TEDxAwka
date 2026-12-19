import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { ContactMessageModel } from "@/server/db/models/contact-message";
import { NewsletterSubscriberModel } from "@/server/db/models/newsletter-subscriber";
import { writeAuditLog } from "@/server/services/audit";
const messageSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i), status: z.enum(["new", "read", "archived"]) });
const subscriberSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i), action: z.enum(["unsubscribe", "restore"]) });
export type AdminInboxMessage = { id: string; name: string; email: string; subject: string; message: string; status: "new" | "read" | "archived"; createdAt: string };
export type AdminSubscriber = { id: string; email: string; subscribed: boolean; createdAt: string };
export type AdminInboxData = { messages: AdminInboxMessage[]; subscribers: AdminSubscriber[] };

export async function getAdminInbox(): Promise<AdminInboxData> {
  await connectToDatabase();
  const [messages, subscribers] = await Promise.all([
    ContactMessageModel.find().sort({ createdAt: -1 }).limit(500).lean(),
    NewsletterSubscriberModel.find().sort({ createdAt: -1 }).limit(2000).lean(),
  ]);
  const date = (value: Date) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(value);
  return {
    messages: messages.map((item) => ({ id: item._id.toString(), name: item.name, email: item.email, subject: item.subject ?? "", message: item.message, status: item.status, createdAt: date(item.createdAt) })),
    subscribers: subscribers.map((item) => ({ id: item._id.toString(), email: item.email, subscribed: !item.unsubscribedAt, createdAt: item.createdAt ? date(item.createdAt) : "—" })),
  };
}

export async function getActiveSubscribersForExport(): Promise<Array<{ email: string; subscribedAt: Date | undefined }>> {
  await connectToDatabase();
  const subscribers = await NewsletterSubscriberModel.find({ $or: [{ unsubscribedAt: { $exists: false } }, { unsubscribedAt: null }] }).sort({ createdAt: 1 }).select({ email: 1, createdAt: 1 }).lean();
  return subscribers.map((item) => ({ email: item.email, subscribedAt: item.createdAt }));
}

export async function updateMessageStatus(raw: unknown, actorId: string): Promise<void> {
  const input = messageSchema.parse(raw);
  await connectToDatabase();
  const existing = await ContactMessageModel.findById(input.id).lean();
  if (!existing) throw new Error("That message no longer exists.");
  if (existing.status === input.status) return;
  await ContactMessageModel.updateOne({ _id: input.id }, { $set: { status: input.status } }, { runValidators: true });
  await writeAuditLog({ actorId, action: `contact_message.marked_${input.status}`, entityType: "contactMessage", entityId: input.id, before: { status: existing.status }, after: { status: input.status } });
}

export async function recordSubscriberExport(actorId: string, count: number): Promise<void> {
  await writeAuditLog({ actorId, action: "newsletter_subscribers.exported", entityType: "newsletterSubscriber", after: { exportedCount: count } });
}

export async function updateSubscriber(raw: unknown, actorId: string): Promise<void> {
  const input = subscriberSchema.parse(raw);
  await connectToDatabase();
  const existing = await NewsletterSubscriberModel.findById(input.id).lean();
  if (!existing) throw new Error("That subscriber no longer exists.");
  const unsubscribedAt = input.action === "unsubscribe" ? existing.unsubscribedAt ?? new Date() : undefined;
  if (input.action === "restore" && !existing.unsubscribedAt) return;
  if (input.action === "unsubscribe" && existing.unsubscribedAt) return;
  if (input.action === "unsubscribe") await NewsletterSubscriberModel.updateOne({ _id: input.id }, { $set: { unsubscribedAt } }, { runValidators: true });
  else await NewsletterSubscriberModel.updateOne({ _id: input.id }, { $unset: { unsubscribedAt: 1 } }, { runValidators: true });
  await writeAuditLog({ actorId, action: input.action === "unsubscribe" ? "newsletter_subscriber.unsubscribed" : "newsletter_subscriber.restored", entityType: "newsletterSubscriber", entityId: input.id, before: { subscribed: !existing.unsubscribedAt }, after: { subscribed: input.action === "restore" } });
}

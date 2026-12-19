import "server-only";
import { randomUUID } from "node:crypto";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { EventModel } from "@/server/db/models/event";
import { MediaModel } from "@/server/db/models/media";
import { UserModel } from "@/server/db/models/user";
import { deleteStoredObject, getStoredObject, putStoredObject } from "@/server/storage/s3";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const metadataSchema = z.object({ altText: z.string().trim().max(240), eventId: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")]), status: z.enum(["draft", "published"]), sortOrder: z.number().int().min(0) });
export type AdminMedia = { id: string; filename: string; mimeType: string; sizeBytes: number; altText: string; uploader: string; eventId: string; eventYear: string; status: "draft" | "published" | "archived"; sortOrder: number; url: string };

export async function getAdminMedia(): Promise<AdminMedia[]> {
  await connectToDatabase();
  const [media, events] = await Promise.all([MediaModel.find({ status: { $ne: "archived" } }).sort({ createdAt: -1 }).lean(), EventModel.find({ status: { $ne: "archived" } }).select({ date: 1 }).lean()]);
  const eventYears = new Map(events.map((event) => [event._id.toString(), String(event.date.getFullYear())]));
  const uploaderIds = [...new Set(media.flatMap((item) => item.uploadedBy ? [item.uploadedBy.toString()] : []))].map((id) => new Types.ObjectId(id));
  const users = uploaderIds.length ? await UserModel.find({ _id: { $in: uploaderIds } }).select({ name: 1 }).lean() : [];
  const names = new Map(users.map((user) => [user._id.toString(), user.name]));
  return media.map((item) => ({ id: item._id.toString(), filename: item.filename, mimeType: item.mimeType, sizeBytes: item.sizeBytes, altText: item.altText ?? "", uploader: item.uploadedBy ? names.get(item.uploadedBy.toString()) ?? "Admin" : "Admin", eventId: item.eventId?.toString() ?? "", eventYear: item.eventId ? eventYears.get(item.eventId.toString()) ?? "—" : "—", status: item.status, sortOrder: item.sortOrder, url: "/api/media/" + item._id.toString() + "/file" }));
}

export async function getMediaEventOptions(): Promise<Array<{ id: string; name: string }>> {
  await connectToDatabase();
  const events = await EventModel.find({ status: { $ne: "archived" } }).sort({ date: -1 }).select({ name: 1 }).lean();
  return events.map((event) => ({ id: event._id.toString(), name: event.name }));
}

export async function uploadAdminMedia(input: { filename: string; mimeType: string; sizeBytes: number; body: Uint8Array; altText: string; eventId: string; status: string; actorId: string }): Promise<AdminMedia> {
  await connectToDatabase();
  const parsed = metadataSchema.parse({ altText: input.altText, eventId: input.eventId, status: input.status, sortOrder: await MediaModel.countDocuments() });
  if (!imageTypes.has(input.mimeType)) throw new Error("Upload a JPEG, PNG, WebP, or GIF image.");
  if (input.sizeBytes < 1 || input.sizeBytes > 10 * 1024 * 1024 || input.body.byteLength !== input.sizeBytes) throw new Error("Image must be smaller than 10 MB.");
  const filename = input.filename.replace(/[^\w.-]+/g, "-").slice(-180) || "image";
  const extension = filename.includes(".") ? filename.split(".").pop()?.toLowerCase() : "img";
  const storageKey = "media/" + new Date().toISOString().slice(0, 10) + "/" + randomUUID() + "." + (extension || "img");
  if (parsed.eventId && !await EventModel.exists({ _id: parsed.eventId })) throw new Error("Select an existing event edition.");
  await putStoredObject(storageKey, input.body, input.mimeType);
  let item;
  try {
    item = await MediaModel.create({ uploadedBy: new Types.ObjectId(input.actorId), eventId: parsed.eventId ? new Types.ObjectId(parsed.eventId) : undefined, filename, storageKey, mimeType: input.mimeType, sizeBytes: input.sizeBytes, altText: parsed.altText || undefined, status: parsed.status, sortOrder: parsed.sortOrder });
  } catch (error) {
    try { await deleteStoredObject(storageKey); } catch { /* Preserve the database error; storage cleanup can be retried operationally. */ }
    throw error;
  }
  await writeAuditLog({ actorId: input.actorId, action: "media.uploaded", entityType: "media", entityId: item._id.toString(), after: { filename, mimeType: input.mimeType, sizeBytes: input.sizeBytes, status: parsed.status } });
  const year = parsed.eventId ? await EventModel.findById(parsed.eventId).select({ date: 1 }).lean() : null;
  return { id: item._id.toString(), filename, mimeType: input.mimeType, sizeBytes: input.sizeBytes, altText: parsed.altText, uploader: "You", eventId: parsed.eventId, eventYear: year ? String(year.date.getFullYear()) : "—", status: parsed.status, sortOrder: parsed.sortOrder, url: "/api/media/" + item._id.toString() + "/file" };
}

export async function saveAdminMediaMetadata(raw: unknown, actorId: string): Promise<string> {
  const inputSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i), altText: z.string().trim().max(240), eventId: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")]), status: z.enum(["draft", "published", "archived"]), sortOrder: z.coerce.number().int().min(0) });
  const input = inputSchema.parse(raw);
  await connectToDatabase();
  const existing = await MediaModel.findById(input.id).lean();
  if (!existing) throw new Error("That media asset no longer exists.");
  if (input.eventId && !await EventModel.exists({ _id: input.eventId })) throw new Error("Select an existing event edition.");
  const saved = await MediaModel.findByIdAndUpdate(input.id, { $set: { altText: input.altText || undefined, eventId: input.eventId ? new Types.ObjectId(input.eventId) : undefined, status: input.status } }, { new: true, runValidators: true }).lean();
  if (!saved) throw new Error("Media details could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "published" ? "media.updated_and_published" : input.status === "archived" ? "media.archived" : "media.saved_draft", entityType: "media", entityId: saved._id.toString(), before: { filename: existing.filename, status: existing.status }, after: { filename: saved.filename, status: saved.status } });
  return saved._id.toString();
}

export async function getMediaFile(id: string, authenticated: boolean): Promise<{ body: Uint8Array; mimeType: string; filename: string } | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  await connectToDatabase();
  const item = await MediaModel.findById(id).lean();
  if (!item || item.status === "archived" || (item.status !== "published" && !authenticated)) return null;
  const object = await getStoredObject(item.storageKey);
  return { body: object.body, mimeType: object.contentType ?? item.mimeType, filename: item.filename };
}

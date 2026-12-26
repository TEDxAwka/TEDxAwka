import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { EventModel } from "@/server/db/models/event";
import { MediaModel } from "@/server/db/models/media";
import { SponsorModel } from "@/server/db/models/sponsor";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const inputSchema = z.object({ id: z.union([objectId, z.literal("")]), name: z.string().trim().min(1).max(180), tier: z.string().trim().max(120), eventId: z.union([objectId, z.literal("")]), logoMediaId: z.union([objectId, z.literal("")]), websiteUrl: z.union([z.literal(""), z.string().url()]), description: z.string().trim().max(2000), sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published", "archived"]) });
export type AdminSponsor = { id: string; name: string; tier: string; eventId: string; eventYear: string; logoMediaId: string; logoName: string; websiteUrl: string; description: string; status: "draft" | "published" | "archived"; sortOrder: number };
export type SponsorAdminData = { sponsors: AdminSponsor[]; events: Array<{ id: string; name: string }>; media: Array<{ id: string; filename: string }> };

export async function getAdminSponsors(): Promise<SponsorAdminData> {
  await connectToDatabase();
  const [sponsors, eventDocs, mediaDocs] = await Promise.all([
    SponsorModel.find().sort({ sortOrder: 1, name: 1 }).lean(),
    EventModel.find({ status: { $ne: "archived" } }).sort({ date: -1 }).select({ name: 1, date: 1 }).lean(),
    MediaModel.find({ status: "published" }).sort({ sortOrder: 1, filename: 1 }).select({ filename: 1 }).lean(),
  ]);
  const eventById = new Map(eventDocs.map((event) => [event._id.toString(), event]));
  const mediaNames = new Map(mediaDocs.map((media) => [media._id.toString(), media.filename]));
  return {
    events: eventDocs.map((event) => ({ id: event._id.toString(), name: event.name })),
    media: mediaDocs.map((media) => ({ id: media._id.toString(), filename: media.filename })),
    sponsors: sponsors.map((sponsor) => {
      const event = sponsor.eventId ? eventById.get(sponsor.eventId.toString()) : undefined;
      return { id: sponsor._id.toString(), name: sponsor.name, tier: sponsor.tier ?? "", eventId: sponsor.eventId?.toString() ?? "", eventYear: event ? String(event.date.getFullYear()) : "—", logoMediaId: sponsor.logoMediaId?.toString() ?? "", logoName: sponsor.logoMediaId ? mediaNames.get(sponsor.logoMediaId.toString()) ?? "Missing asset" : "No logo", websiteUrl: sponsor.websiteUrl ?? "", description: sponsor.description ?? "", status: sponsor.status, sortOrder: sponsor.sortOrder };
    }),
  };
}

export async function saveAdminSponsor(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  if (input.websiteUrl && new URL(input.websiteUrl).protocol !== "https:") throw new Error("Sponsor website URL must use HTTPS.");
  await connectToDatabase();
  if (input.eventId && !await EventModel.exists({ _id: input.eventId })) throw new Error("Select an existing event edition.");
  if (input.logoMediaId && !await MediaModel.exists({ _id: input.logoMediaId, status: { $ne: "archived" } })) throw new Error("Select an available media asset.");
  const existing = input.id ? await SponsorModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That sponsor no longer exists. Refresh and try again.");
  const update = { name: input.name, tier: input.tier || undefined, eventId: input.eventId ? new Types.ObjectId(input.eventId) : undefined, logoMediaId: input.logoMediaId ? new Types.ObjectId(input.logoMediaId) : undefined, websiteUrl: input.websiteUrl || undefined, description: input.description || undefined, status: input.status, sortOrder: input.sortOrder };
  const saved = existing ? await SponsorModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await SponsorModel.create(update);
  if (!saved) throw new Error("The sponsor could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "archived" ? "sponsor.archived" : input.status === "published" ? (existing ? "sponsor.updated_and_published" : "sponsor.created_and_published") : (existing ? "sponsor.saved_draft" : "sponsor.created_draft"), entityType: "sponsor", entityId: saved._id.toString(), before: existing ? { name: existing.name, status: existing.status } : undefined, after: { name: saved.name, status: saved.status } });
  return saved._id.toString();
}

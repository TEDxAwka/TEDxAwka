import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { EventModel } from "@/server/db/models/event";
import { SessionModel } from "@/server/db/models/session";
import { SpeakerModel } from "@/server/db/models/speaker";
import { writeAuditLog } from "@/server/services/audit";

const id = z.string().regex(/^[a-f\d]{24}$/i);
const inputSchema = z.object({ id: z.union([id, z.literal("")]), eventId: id, speakerId: z.union([id, z.literal("")]), title: z.string().trim().min(1).max(200), sessionType: z.string().trim().max(100), startsAt: z.string().min(1), endsAt: z.string(), location: z.string().trim().max(200), description: z.string().trim().max(2000), sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published", "archived"]) });
export type AdminSession = { id: string; eventId: string; eventName: string; speakerId: string; speakerName: string; title: string; sessionType: string; startsAt: string; endsAt: string; location: string; description: string; status: "draft" | "published" | "archived"; sortOrder: number };
export type ProgrammeData = { sessions: AdminSession[]; events: Array<{ id: string; name: string }>; speakers: Array<{ id: string; name: string }> };

export async function getAdminProgramme(): Promise<ProgrammeData> {
  await connectToDatabase();
  const [sessions, eventDocs, speakerDocs] = await Promise.all([
    SessionModel.find().sort({ startsAt: 1, sortOrder: 1 }).lean(),
    EventModel.find({ status: { $ne: "archived" } }).sort({ date: -1 }).select({ name: 1 }).lean(),
    SpeakerModel.find({ status: { $ne: "archived" } }).sort({ name: 1 }).select({ name: 1 }).lean(),
  ]);
  const eventNames = new Map(eventDocs.map((item) => [item._id.toString(), item.name]));
  const speakerNames = new Map(speakerDocs.map((item) => [item._id.toString(), item.name]));
  return {
    events: eventDocs.map((item) => ({ id: item._id.toString(), name: item.name })),
    speakers: speakerDocs.map((item) => ({ id: item._id.toString(), name: item.name })),
    sessions: sessions.map((item) => ({ id: item._id.toString(), eventId: item.eventId.toString(), eventName: eventNames.get(item.eventId.toString()) ?? "Unknown event", speakerId: item.speakerId?.toString() ?? "", speakerName: item.speakerId ? speakerNames.get(item.speakerId.toString()) ?? "Speaker" : "", title: item.title, sessionType: item.sessionType ?? "Talk", startsAt: toLocalInput(item.startsAt), endsAt: item.endsAt ? toLocalInput(item.endsAt) : "", location: item.location ?? "", description: item.description ?? "", status: item.status, sortOrder: item.sortOrder })),
  };
}

export async function saveAdminSession(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  const startsAt = parseLagosDate(input.startsAt);
  const endsAt = input.endsAt ? parseLagosDate(input.endsAt) : undefined;
  if (endsAt && endsAt <= startsAt) throw new Error("Session end time must be after its start time.");
  await connectToDatabase();
  if (!await EventModel.exists({ _id: input.eventId })) throw new Error("Select an existing event.");
  if (input.speakerId && !await SpeakerModel.exists({ _id: input.speakerId })) throw new Error("Select an existing speaker.");
  const existing = input.id ? await SessionModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That session no longer exists. Refresh and try again.");
  const update = { eventId: new Types.ObjectId(input.eventId), speakerId: input.speakerId ? new Types.ObjectId(input.speakerId) : undefined, title: input.title, sessionType: input.sessionType || undefined, startsAt, endsAt, location: input.location || undefined, description: input.description || undefined, status: input.status, sortOrder: input.sortOrder };
  const saved = existing ? await SessionModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await SessionModel.create(update);
  if (!saved) throw new Error("The programme session could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "archived" ? "session.archived" : input.status === "published" ? (existing ? "session.updated_and_published" : "session.created_and_published") : (existing ? "session.saved_draft" : "session.created_draft"), entityType: "session", entityId: saved._id.toString(), before: existing ? { title: existing.title, status: existing.status } : undefined, after: { title: saved.title, status: saved.status } });
  return saved._id.toString();
}

function parseLagosDate(value: string): Date {
  const parsed = new Date(value + (value.length === 16 ? ":00" : "") + "+01:00");
  if (Number.isNaN(parsed.getTime())) throw new Error("Enter a valid session date and time.");
  return parsed;
}
function toLocalInput(value: Date): string { return new Date(value.getTime() + 60 * 60_000).toISOString().slice(0, 16); }

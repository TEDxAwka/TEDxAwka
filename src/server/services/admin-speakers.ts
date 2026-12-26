import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { EventModel } from "@/server/db/models/event";
import { SessionModel } from "@/server/db/models/session";
import { SpeakerModel } from "@/server/db/models/speaker";

const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const photoSchema = z.union([
  z.literal(""),
  z.string().url(),
  z.string().regex(/^\/api\/media\/[a-f\d]{24}\/file$/i),
]);
const inputSchema = z
  .object({
    id: z.union([idSchema, z.literal("")]),
    name: z.string().trim().min(1).max(160),
    slug: z.string().trim().max(180).optional().default(""),
    title: z.string().trim().max(180),
    talkTitle: z.string().trim().max(220),
    bio: z.string().trim().max(5000),
    photoUrl: photoSchema,
    sortOrder: z.coerce.number().int().min(0).max(100_000),
    status: z.enum(["draft", "published", "archived"]),
  })
  .transform((input, ctx) => {
    const slug = (input.slug || input.name)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug || slug.length > 180)
      ctx.addIssue({
        code: "custom",
        path: ["slug"],
        message: "Enter a name that can form a profile slug.",
      });
    return { ...input, slug };
  })
  .pipe(
    z.object({
      id: z.union([idSchema, z.literal("")]),
      name: z.string(),
      slug: z
        .string()
        .min(1)
        .max(180)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      title: z.string(),
      talkTitle: z.string(),
      bio: z.string(),
      photoUrl: photoSchema,
      sortOrder: z.number().int().min(0).max(100_000),
      status: z.enum(["draft", "published", "archived"]),
    }),
  );

export type AdminSpeaker = {
  id: string;
  name: string;
  slug: string;
  title: string;
  talkTitle: string;
  bio: string;
  photoUrl: string;
  eventYear: string;
  status: "draft" | "published" | "archived";
  sortOrder: number;
};

export async function getAdminSpeakers(): Promise<AdminSpeaker[]> {
  await connectToDatabase();
  const speakers = await SpeakerModel.find()
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  const ids = speakers.map((speaker) => speaker._id);
  const sessions = ids.length
    ? await SessionModel.find({ speakerId: { $in: ids } })
        .select({ speakerId: 1, eventId: 1 })
        .lean()
    : [];
  const eventIds = [
    ...new Set(sessions.map((session) => session.eventId.toString())),
  ].map((id) => new Types.ObjectId(id));
  const events = eventIds.length
    ? await EventModel.find({ _id: { $in: eventIds } })
        .select({ date: 1 })
        .lean()
    : [];
  const years = new Map(
    events.map((event) => [
      event._id.toString(),
      String(event.date.getFullYear()),
    ]),
  );
  const sessionYears = new Map<string, string>();
  for (const session of sessions)
    if (!sessionYears.has(session.speakerId!.toString()))
      sessionYears.set(
        session.speakerId!.toString(),
        years.get(session.eventId.toString()) ?? "",
      );
  return speakers.map((speaker) => ({
    id: speaker._id.toString(),
    name: speaker.name,
    slug: speaker.slug,
    title: speaker.title ?? "",
    talkTitle: speaker.talkTitle ?? "",
    bio: speaker.bio ?? "",
    photoUrl: speaker.photoUrl ?? "",
    eventYear: sessionYears.get(speaker._id.toString()) ?? "—",
    status: speaker.status,
    sortOrder: speaker.sortOrder,
  }));
}

export async function saveAdminSpeaker(
  raw: unknown,
  actorId: string,
): Promise<string> {
  const input = inputSchema.parse(raw);
  if (
    input.photoUrl.startsWith("http") &&
    new URL(input.photoUrl).protocol !== "https:"
  )
    throw new Error("Speaker photo URL must use HTTPS.");
  await connectToDatabase();
  const update = {
    name: input.name,
    slug: input.slug.toLowerCase(),
    title: input.title || undefined,
    talkTitle: input.talkTitle || undefined,
    bio: input.bio || undefined,
    photoUrl: input.photoUrl || undefined,
    status: input.status,
    sortOrder: input.sortOrder,
  };
  const existing = input.id
    ? await SpeakerModel.findById(input.id).lean()
    : null;
  if (input.id && !existing)
    throw new Error("That speaker no longer exists. Refresh and try again.");
  const saved = existing
    ? await SpeakerModel.findByIdAndUpdate(
        input.id,
        { $set: update },
        { new: true, runValidators: true },
      ).lean()
    : await SpeakerModel.create(update);
  if (!saved) throw new Error("The speaker could not be saved.");
  await writeAuditLog({
    actorId,
    action:
      input.status === "archived"
        ? "speaker.archived"
        : input.status === "published"
        ? existing
          ? "speaker.updated_and_published"
          : "speaker.created_and_published"
        : existing
          ? "speaker.saved_draft"
          : "speaker.created_draft",
    entityType: "speaker",
    entityId: saved._id.toString(),
    before: existing
      ? { name: existing.name, status: existing.status }
      : undefined,
    after: { name: saved.name, status: saved.status },
  });
  return saved._id.toString();
}

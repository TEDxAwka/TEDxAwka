import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { EventModel } from "@/server/db/models/event";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const eventInputSchema = z.object({
  id: z.union([objectIdSchema, z.literal("")]),
  name: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens for the slug."),
  date: z.string().date(),
  venue: z.string().trim().min(1).max(200),
  address: z.string().trim().max(500),
  phone: z.string().trim().max(50),
  email: z.union([z.literal(""), z.email()]),
  heroTitle: z.string().trim().max(200),
  heroSubtitle: z.string().trim().max(500),
  description: z.string().trim().max(5000),
  socialLinks: z.string().max(2000),
  status: z.enum(["draft", "published", "archived"]),
  sortOrder: z.coerce.number().int().min(0).max(100_000),
});

export type AdminEvent = {
  id: string;
  name: string;
  slug: string;
  date: string;
  venue: string;
  address: string;
  phone: string;
  email: string;
  heroTitle: string;
  heroSubtitle: string;
  description: string;
  socialLinks: Record<string, string>;
  status: "draft" | "published" | "archived";
  sortOrder: number;
};

export async function getAdminEvents(): Promise<AdminEvent[]> {
  await connectToDatabase();
  const records = await EventModel.find().sort({ sortOrder: 1, date: -1 }).lean();
  return records.map((event) => ({
    id: event._id.toString(),
    name: event.name,
    slug: event.slug,
    date: formatDateInput(event.date),
    venue: event.venue,
    address: event.address ?? "",
    phone: event.phone ?? "",
    email: event.email ?? "",
    heroTitle: event.heroTitle ?? "",
    heroSubtitle: event.heroSubtitle ?? "",
    description: event.description ?? "",
    socialLinks: event.socialLinks ?? {},
    status: event.status,
    sortOrder: event.sortOrder,
  }));
}

export async function saveAdminEvent(rawInput: unknown, actorId: string): Promise<string> {
  const input = eventInputSchema.parse(rawInput);
  await connectToDatabase();
  const date = new Date(`${input.date}T09:00:00+01:00`);
  const socialLinks = Object.fromEntries(input.socialLinks.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const separator = line.indexOf("=");
    if (separator < 1) throw new Error("Enter social links one per line as platform=https://…");
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    const url = z.string().url().parse(value);
    if (new URL(url).protocol !== "https:") throw new Error("Social links must use HTTPS.");
    return [key, url];
  }));
  const update = {
    name: input.name,
    slug: input.slug.toLowerCase(),
    date,
    venue: input.venue,
    address: input.address || undefined,
    phone: input.phone || undefined,
    email: input.email.toLowerCase() || undefined,
    heroTitle: input.heroTitle || undefined,
    heroSubtitle: input.heroSubtitle || undefined,
    description: input.description || undefined,
    socialLinks,
    status: input.status,
    sortOrder: input.sortOrder,
  };
  const existing = input.id ? await EventModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That event no longer exists. Refresh and try again.");
  const saved = existing
    ? await EventModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean()
    : await EventModel.create(update);
  if (!saved) throw new Error("The event could not be saved.");
  await writeAuditLog({
    actorId,
    action: input.status === "archived" ? "event.archived" : input.status === "published" ? (existing ? "event.updated_and_published" : "event.created_and_published") : (existing ? "event.saved_draft" : "event.created_draft"),
    entityType: "event",
    entityId: saved._id.toString(),
    before: existing ? { name: existing.name, slug: existing.slug, date: existing.date, status: existing.status } : undefined,
    after: { name: saved.name, slug: saved.slug, date: saved.date, status: saved.status },
  });
  return saved._id.toString();
}

function formatDateInput(value: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(value);
}

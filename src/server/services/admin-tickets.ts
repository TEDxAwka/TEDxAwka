import "server-only";
import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { writeAuditLog } from "@/server/services/audit";
import { EventModel } from "@/server/db/models/event";
import { TicketClickModel } from "@/server/db/models/ticket-click";
import { TicketTypeModel } from "@/server/db/models/ticket-type";

const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const ticketInputSchema = z.object({
  id: z.union([idSchema, z.literal("")]),
  eventId: idSchema,
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000),
  priceNaira: z.coerce.number().int().min(0).max(100_000_000),
  benefits: z.string().max(4000),
  checkoutUrl: z.union([z.literal(""), z.string().url().refine((value) => new URL(value).protocol === "https:", "Checkout URL must use HTTPS")]),
  salesStartAt: z.string(),
  salesEndAt: z.string(),
  status: z.enum(["draft", "published", "archived"]),
  sortOrder: z.coerce.number().int().min(0).max(100_000),
});

export type AdminTicket = {
  id: string;
  eventId: string;
  eventName: string;
  name: string;
  description: string;
  priceKobo: number;
  benefits: string[];
  checkoutUrl: string;
  salesStartAt: string;
  salesEndAt: string;
  status: "draft" | "published" | "archived";
  sortOrder: number;
  clicks: number;
};

export type TicketAdminData = { events: Array<{ id: string; name: string }>; tickets: AdminTicket[] };

export async function getAdminTicketData(): Promise<TicketAdminData> {
  await connectToDatabase();
  const [events, records] = await Promise.all([
    EventModel.find({ status: { $ne: "archived" } }).sort({ sortOrder: 1, date: 1 }).select({ name: 1 }).lean(),
    TicketTypeModel.find().sort({ sortOrder: 1, name: 1 }).lean(),
  ]);
  const eventNames = new Map(events.map((event) => [event._id.toString(), event.name]));
  const clickCounts = records.length
    ? await TicketClickModel.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { ticketTypeId: { $in: records.map((record) => record._id) } } },
      { $group: { _id: "$ticketTypeId", count: { $sum: 1 } } },
    ])
    : [];
  const counts = new Map(clickCounts.map((item) => [item._id.toString(), item.count]));
  return {
    events: events.map((event) => ({ id: event._id.toString(), name: event.name })),
    tickets: records.map((ticket) => ({
      id: ticket._id.toString(),
      eventId: ticket.eventId.toString(),
      eventName: eventNames.get(ticket.eventId.toString()) ?? "Unknown event",
      name: ticket.name,
      description: ticket.description ?? "",
      priceKobo: ticket.priceKobo,
      benefits: ticket.benefits,
      checkoutUrl: ticket.checkoutUrl ?? "",
      salesStartAt: toDateTimeLocal(ticket.salesStartAt),
      salesEndAt: toDateTimeLocal(ticket.salesEndAt),
      status: ticket.status,
      sortOrder: ticket.sortOrder,
      clicks: counts.get(ticket._id.toString()) ?? 0,
    })),
  };
}

export async function saveAdminTicket(rawInput: unknown, actorId: string): Promise<string> {
  const input = ticketInputSchema.parse(rawInput);
  await connectToDatabase();
  const event = await EventModel.findById(input.eventId).select({ _id: 1 }).lean();
  if (!event) throw new Error("Choose an existing event for this ticket.");

  const parseOptionalDate = (value: string, label: string) => {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) throw new Error(`${label} must be a valid date.`);
    return date;
  };
  const salesStartAt = parseOptionalDate(input.salesStartAt, "Sales start");
  const salesEndAt = parseOptionalDate(input.salesEndAt, "Sales end");
  if (salesStartAt && salesEndAt && salesEndAt < salesStartAt) throw new Error("Sales end must be after sales start.");

  const update = {
    eventId: new Types.ObjectId(input.eventId),
    name: input.name,
    description: input.description,
    priceKobo: input.priceNaira * 100,
    benefits: input.benefits.split("\n").map((benefit) => benefit.trim()).filter(Boolean),
    checkoutUrl: input.checkoutUrl || undefined,
    salesStartAt,
    salesEndAt,
    status: input.status,
    sortOrder: input.sortOrder,
  };
  const existing = input.id ? await TicketTypeModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That ticket no longer exists. Refresh and try again.");
  const saved = existing
    ? await TicketTypeModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean()
    : await TicketTypeModel.create(update);
  if (!saved) throw new Error("The ticket could not be saved.");

  await writeAuditLog({
    actorId,
    action: input.status === "archived" ? "ticket.archived" : input.status === "published" ? (existing ? "ticket.updated_and_published" : "ticket.created_and_published") : (existing ? "ticket.saved_draft" : "ticket.created_draft"),
    entityType: "tickettype",
    entityId: saved._id.toString(),
    before: existing ? auditSnapshot(existing) : undefined,
    after: auditSnapshot(saved),
  });
  return saved._id.toString();
}

function auditSnapshot(value: {
  eventId: Types.ObjectId;
  name: string;
  priceKobo: number;
  status: string;
  checkoutUrl?: string;
}) {
  return { eventId: value.eventId.toString(), name: value.name, priceKobo: value.priceKobo, status: value.status, checkoutUrl: value.checkoutUrl };
}

function toDateTimeLocal(value?: Date): string {
  if (!value) return "";
  const date = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}

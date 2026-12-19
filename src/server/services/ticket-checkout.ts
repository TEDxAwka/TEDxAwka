import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { TicketClickModel } from "@/server/db/models/ticket-click";
import { TicketTypeModel } from "@/server/db/models/ticket-type";
import { EventModel } from "@/server/db/models/event";
import { getEligibleCheckoutUrl } from "@/lib/ticket-checkout";

const ticketIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export async function recordTicketClickAndGetCheckout(
  ticketId: string,
  requestInfo: { referrer?: string; userAgent?: string },
): Promise<string | null> {
  const parsedId = ticketIdSchema.safeParse(ticketId);
  if (!parsedId.success) return null;

  await connectToDatabase();
  const ticket = await TicketTypeModel.findById(parsedId.data).lean();
  if (!ticket) return null;
  const event = await EventModel.findOne({ _id: ticket.eventId, status: "published" }).select({ _id: 1 }).lean();
  const checkoutUrl = getEligibleCheckoutUrl(ticket, event ? "published" : undefined);
  if (!checkoutUrl) return null;

  await TicketClickModel.create({ ticketTypeId: ticket._id, ...requestInfo });
  return checkoutUrl;
}

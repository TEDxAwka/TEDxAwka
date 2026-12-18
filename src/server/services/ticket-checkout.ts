import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { TicketClickModel } from "@/server/db/models/ticket-click";
import { TicketTypeModel } from "@/server/db/models/ticket-type";

const ticketIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export async function recordTicketClickAndGetCheckout(
  ticketId: string,
  requestInfo: { referrer?: string; userAgent?: string },
): Promise<string | null> {
  const parsedId = ticketIdSchema.safeParse(ticketId);
  if (!parsedId.success) return null;

  await connectToDatabase();
  const ticket = await TicketTypeModel.findById(parsedId.data).lean();
  if (!ticket || ticket.status !== "published") return null;

  const now = Date.now();
  if ((ticket.salesStartAt && ticket.salesStartAt.getTime() > now)
    || (ticket.salesEndAt && ticket.salesEndAt.getTime() < now)) return null;

  const checkoutUrl = validateCheckoutUrl(ticket.checkoutUrl);
  if (!checkoutUrl) return null;

  await TicketClickModel.create({ ticketTypeId: ticket._id, ...requestInfo });
  return checkoutUrl;
}

function validateCheckoutUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

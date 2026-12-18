import { NextResponse, type NextRequest } from "next/server";
import { recordTicketClickAndGetCheckout } from "@/server/services/ticket-checkout";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const checkoutUrl = await recordTicketClickAndGetCheckout(id, {
    referrer: request.headers.get("referer") ?? undefined,
    userAgent: request.headers.get("user-agent") ?? undefined,
  });
  if (!checkoutUrl) return new Response("This ticket is unavailable.", { status: 404 });
  return NextResponse.redirect(checkoutUrl, { status: 302 });
}

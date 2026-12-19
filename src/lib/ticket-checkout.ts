export function validateCheckoutUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function isWithinSalesWindow(start?: Date, end?: Date, now = Date.now()): boolean {
  return (!start || start.getTime() <= now) && (!end || end.getTime() >= now);
}

export function getEligibleCheckoutUrl(
  ticket: { status: string; checkoutUrl?: string; salesStartAt?: Date; salesEndAt?: Date },
  eventStatus: string | undefined,
  now = Date.now(),
): string | null {
  if (ticket.status !== "published" || eventStatus !== "published") return null;
  if (!isWithinSalesWindow(ticket.salesStartAt, ticket.salesEndAt, now)) return null;
  return validateCheckoutUrl(ticket.checkoutUrl);
}

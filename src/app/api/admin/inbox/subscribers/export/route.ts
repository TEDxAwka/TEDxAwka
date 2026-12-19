import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/require-role";
import { getActiveSubscribersForExport, recordSubscriberExport } from "@/server/services/admin-inbox";

export async function GET() {
  const user = await requireRole("admin");
  const subscribers = await getActiveSubscribersForExport();
  await recordSubscriberExport(user.id, subscribers.length);
  const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const csv = ["email,subscribed_at", ...subscribers.map((item) => `${quote(item.email)},${quote(item.subscribedAt?.toISOString() ?? "")}`)].join("\r\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=tedxawka-subscribers.csv", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}

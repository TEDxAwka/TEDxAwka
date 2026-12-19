import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { submitContactMessage } from "@/server/services/public-contact";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 32_768) {
    return NextResponse.json({ error: "Message is too large." }, { status: 413 });
  }
  const origin = request.headers.get("origin");
  if (origin) {
    try { if (new URL(origin).host !== new URL(request.url).host) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
    catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
  }
  try {
    const form = await request.json() as unknown;
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
    const result = await submitContactMessage(form, ip.slice(0, 80));
    return NextResponse.json({ ok: true, notificationSent: result.notificationSent });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: "Please complete the form with a valid name, email and message." }, { status: 400 });
    const message = error instanceof Error ? error.message : "Your message could not be sent. Please try again.";
    return NextResponse.json({ error: message }, { status: message.startsWith("Too many") ? 429 : 500 });
  }
}

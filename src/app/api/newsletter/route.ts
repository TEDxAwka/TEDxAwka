import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { subscribeToNewsletter } from "@/server/services/public-newsletter";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 2_048) {
    return NextResponse.json({ error: "Signup request is too large." }, { status: 413 });
  }
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  }

  try {
    const form = await request.json() as unknown;
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
    await subscribeToNewsletter(form, ip.slice(0, 80));
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Enter a valid email address to subscribe." }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Signup could not be completed. Please try again.";
    return NextResponse.json({ error: message }, { status: message.startsWith("Too many") ? 429 : 500 });
  }
}

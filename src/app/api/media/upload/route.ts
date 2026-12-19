import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireRole } from "@/server/auth/require-role";
import { uploadAdminMedia } from "@/server/services/admin-media";
import { ZodError } from "zod";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await requireRole("admin", "editor");
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 10 * 1024 * 1024 + 100_000) return NextResponse.json({ error: "Image must be smaller than 10 MB." }, { status: 413 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    const media = await uploadAdminMedia({ filename: file.name, mimeType: file.type, sizeBytes: file.size, body: new Uint8Array(await file.arrayBuffer()), altText: String(form.get("altText") ?? ""), eventId: String(form.get("eventId") ?? ""), status: String(form.get("status") ?? "published"), actorId: user.id });
    revalidateTag("public-media");
    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to upload media.";
    const inputError = error instanceof ZodError || [
      "Choose an image to upload.",
      "Upload a JPEG, PNG, WebP, or GIF image.",
      "Image must be smaller than 10 MB.",
      "Select an existing event edition.",
    ].includes(message);
    return NextResponse.json({ error: inputError ? message : "The upload could not be completed. Check storage and database access, then try again." }, { status: inputError ? 400 : 500 });
  }
}

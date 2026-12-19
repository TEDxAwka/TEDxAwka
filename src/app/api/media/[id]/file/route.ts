import { NextResponse } from "next/server";
import { auth } from "@/server/auth/config";
import { getMediaFile } from "@/server/services/admin-media";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, session] = await Promise.all([params, auth()]);
  try {
    const asset = await getMediaFile(id, Boolean(session?.user));
    if (!asset) return new Response("Not found", { status: 404 });
    const filename = asset.filename.replace(/["\\\r\n]/g, "");
    return new NextResponse(new Blob([new Uint8Array(asset.body)], { type: asset.mimeType }), { headers: { "Content-Type": asset.mimeType, "Content-Disposition": "inline; filename=\"" + filename + "\"", "X-Content-Type-Options": "nosniff", "Cache-Control": session?.user ? "private, no-store" : "public, max-age=3600" } });
  } catch {
    return new Response("Media asset is unavailable", { status: 502 });
  }
}

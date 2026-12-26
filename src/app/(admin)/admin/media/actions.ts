"use server";

import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminMediaMetadata } from "@/server/services/admin-media";

export async function saveMediaAction(formData: FormData): Promise<void> {
  const user = await requireRole("admin", "editor");
  try {
    const status = String(formData.get("actionStatus") ?? "draft");
    const id = await saveAdminMediaMetadata({
      id: formData.get("id"),
      altText: formData.get("altText"),
      eventId: formData.get("eventId"),
      status,
      sortOrder: formData.get("sortOrder"),
    }, user.id);
    revalidateTag("public-media");
    revalidateTag("public-sponsors");
    redirect(status === "archived" ? "/admin/media?saved=archived" : "/admin/media?asset=" + id + "&saved=" + status);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    const message = error instanceof Error ? error.message : "Media details could not be saved.";
    redirect("/admin/media?error=" + encodeURIComponent(message));
  }
}

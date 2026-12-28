"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminEvent } from "@/server/services/admin-events";

export async function saveEventAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  try {
    const id = await saveAdminEvent({ ...Object.fromEntries(formData.entries()), status }, user.id);
    revalidateTag("public-event");
    revalidateTag("public-tickets");
    redirect(status === "archived" ? "/admin/events?saved=archived" : `/admin/events?event=${id}&saved=${status}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    const message = error instanceof Error ? error.message : "Unable to save event.";
    redirect(`/admin/events?error=${encodeURIComponent(message)}`);
  }
}

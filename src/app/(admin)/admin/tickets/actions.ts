"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminTicket } from "@/server/services/admin-tickets";

export async function saveTicketAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  const values = Object.fromEntries(formData.entries());
  try {
    const id = await saveAdminTicket({ ...values, status }, user.id);
    revalidateTag("public-tickets");
    redirect(status === "archived" ? "/admin/tickets?saved=archived" : `/admin/tickets?ticket=${id}&saved=${status}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    const message = error instanceof Error ? error.message : "Unable to save ticket.";
    redirect(`/admin/tickets?error=${encodeURIComponent(message)}`);
  }
}

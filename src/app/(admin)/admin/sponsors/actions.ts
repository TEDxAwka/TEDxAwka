"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminSponsor } from "@/server/services/admin-sponsors";

export async function saveSponsorAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  try { const id = await saveAdminSponsor({ ...Object.fromEntries(formData.entries()), status }, user.id); revalidateTag("public-sponsors"); redirect(status === "archived" ? "/admin/sponsors?saved=archived" : `/admin/sponsors?sponsor=${id}&saved=${status}`); }
  catch (error) { if (error && typeof error === "object" && "digest" in error) throw error; redirect(`/admin/sponsors?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save sponsor.")}`); }
}

"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminSession } from "@/server/services/admin-programme";

export async function saveProgrammeAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  try { const id = await saveAdminSession({ ...Object.fromEntries(formData.entries()), status }, user.id); revalidateTag("public-programme"); redirect(status === "archived" ? "/admin/programme?saved=archived" : `/admin/programme?session=${id}&saved=${status}`); }
  catch (error) { if (error && typeof error === "object" && "digest" in error) throw error; redirect(`/admin/programme?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save session.")}`); }
}

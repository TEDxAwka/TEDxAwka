"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminTeamMember } from "@/server/services/admin-team";

export async function saveTeamMemberAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  try {
    const id = await saveAdminTeamMember({ ...Object.fromEntries(formData.entries()), status }, user.id);
    revalidateTag("public-team");
    redirect(status === "archived" ? "/admin/team?saved=archived" : `/admin/team?member=${id}&saved=${status}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect(`/admin/team?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save team member.")}`);
  }
}

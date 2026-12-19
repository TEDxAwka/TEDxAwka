"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminTeamMember } from "@/server/services/admin-team";

export async function saveTeamMemberAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const status = formData.get("actionStatus") === "published" ? "published" : "draft";
  try {
    const id = await saveAdminTeamMember({ ...Object.fromEntries(formData.entries()), status }, user.id);
    revalidateTag("public-team");
    redirect(`/admin/team?member=${id}&saved=${status}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect(`/admin/team?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save team member.")}`);
  }
}

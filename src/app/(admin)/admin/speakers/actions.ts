"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminSpeaker } from "@/server/services/admin-speakers";

export async function saveSpeakerAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  let id: string;
  try {
    id = await saveAdminSpeaker({ ...Object.fromEntries(formData.entries()), status }, user.id);
  } catch (error) {
    redirect(`/admin/speakers?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save speaker.")}`);
  }
  revalidateTag("public-speakers");
  redirect(status === "archived" ? "/admin/speakers?saved=archived" : `/admin/speakers?speaker=${id}&saved=${status}`);
}

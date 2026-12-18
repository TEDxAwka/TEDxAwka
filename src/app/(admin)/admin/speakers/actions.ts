"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminSpeaker } from "@/server/services/admin-speakers";

export async function saveSpeakerAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const status = formData.get("actionStatus") === "published" ? "published" : "draft";
  try { const id = await saveAdminSpeaker({ ...Object.fromEntries(formData.entries()), status }, user.id); revalidateTag("public-speakers"); redirect(`/admin/speakers?speaker=${id}&saved=${status}`); }
  catch (error) { if (error && typeof error === "object" && "digest" in error) throw error; redirect(`/admin/speakers?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save speaker.")}`); }
}

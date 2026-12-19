"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminSettings } from "@/server/services/admin-settings";

export async function saveSettingsAction(formData: FormData): Promise<void> {
  const user = await requireRole("admin");
  const socialLinks = Object.fromEntries(["instagram", "facebook", "youtube", "linkedin", "x"].map((key) => [key, formData.get("social_" + key)]));
  try {
    await saveAdminSettings({ footerCopy: formData.get("footerCopy"), socialLinks, seoTitle: formData.get("seoTitle"), seoDescription: formData.get("seoDescription"), tedxProgrammeDescription: formData.get("tedxProgrammeDescription"), footerLicenseStatement: formData.get("footerLicenseStatement"), aboutIntro: formData.get("aboutIntro"), vision: formData.get("vision"), mission: formData.get("mission"), aboutStory: formData.get("aboutStory"), aboutVideoUrl: formData.get("aboutVideoUrl"), contactPhotoUrl: formData.get("contactPhotoUrl") }, user.id);
    revalidateTag("public-settings");
    redirect("/admin/settings?saved=1");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    const message = error instanceof Error ? error.message : "Settings could not be saved.";
    redirect("/admin/settings?error=" + encodeURIComponent(message));
  }
}

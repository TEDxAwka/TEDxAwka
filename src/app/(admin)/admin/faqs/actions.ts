"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminFaq } from "@/server/services/admin-faqs";

export async function saveFaqAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const status = formData.get("actionStatus") === "published" ? "published" : "draft";
  try {
    const id = await saveAdminFaq({ ...Object.fromEntries(formData.entries()), status }, user.id);
    revalidateTag("public-faqs");
    redirect(`/admin/faqs?faq=${id}&saved=${status}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect(`/admin/faqs?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save FAQ.")}`);
  }
}

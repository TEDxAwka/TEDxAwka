"use server";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/server/auth/require-role";
import { saveAdminPost } from "@/server/services/admin-posts";

export async function savePostAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  const statusValue = formData.get("actionStatus");
  const status = statusValue === "published" || statusValue === "archived" ? statusValue : "draft";
  try { const id = await saveAdminPost({ ...Object.fromEntries(formData.entries()), status }, user.id); revalidateTag("public-news"); redirect(status === "archived" ? "/admin/news?saved=archived" : `/admin/news?post=${id}&saved=${status}`); }
  catch (error) { if (error && typeof error === "object" && "digest" in error) throw error; redirect(`/admin/news?error=${encodeURIComponent(error instanceof Error ? error.message : "Unable to save article.")}`); }
}

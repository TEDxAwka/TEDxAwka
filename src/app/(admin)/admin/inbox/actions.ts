"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/require-role";
import { updateMessageStatus, updateSubscriber } from "@/server/services/admin-inbox";

export async function updateMessageAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin", "editor");
  try {
    await updateMessageStatus({ id: formData.get("id"), status: formData.get("status") }, user.id);
    revalidatePath("/admin/inbox");
    revalidatePath("/admin");
    redirect("/admin/inbox?tab=messages&saved=message");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect("/admin/inbox?tab=messages&error=" + encodeURIComponent(error instanceof Error ? error.message : "Message status could not be updated."));
  }
}

export async function updateSubscriberAction(formData: FormData): Promise<never> {
  const user = await requireRole("admin");
  try {
    await updateSubscriber({ id: formData.get("id"), action: formData.get("subscriberAction") }, user.id);
    revalidatePath("/admin/inbox");
    revalidatePath("/admin");
    redirect("/admin/inbox?tab=subscribers&saved=subscriber");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect("/admin/inbox?tab=subscribers&error=" + encodeURIComponent(error instanceof Error ? error.message : "Subscriber status could not be updated."));
  }
}

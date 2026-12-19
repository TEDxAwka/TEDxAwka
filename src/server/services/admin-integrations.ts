import "server-only";
import { env } from "@/lib/env";
import { connectToDatabase } from "@/server/db/connection";
import { EventModel } from "@/server/db/models/event";

export type IntegrationStatus = {
  email: { configured: boolean; detail: string };
  storage: { configured: boolean; detail: string };
};

export async function getAdminIntegrationStatus(): Promise<IntegrationStatus> {
  await connectToDatabase();
  const event = await EventModel.findOne({ status: "published" }).sort({ date: 1 }).select({ email: 1 }).lean();
  const emailSenderConfigured = !env.EMAIL_FROM.includes("example.com");
  const emailConfigured = Boolean(env.RESEND_API_KEY) && emailSenderConfigured && Boolean(event?.email);
  const storageConfigured = Boolean(env.STORAGE_ACCESS_KEY_ID && env.STORAGE_SECRET_ACCESS_KEY);

  return {
    email: {
      configured: emailConfigured,
      detail: emailConfigured
        ? "Resend credentials, sender and published event recipient are configured. Send a live test to verify delivery."
        : "Set RESEND_API_KEY, replace the example EMAIL_FROM sender, and add a contact email to a published event.",
    },
    storage: {
      configured: storageConfigured,
      detail: storageConfigured
        ? "Storage credentials are present. Upload an image to verify bucket access."
        : "Set STORAGE_ACCESS_KEY_ID and STORAGE_SECRET_ACCESS_KEY, then verify bucket permissions with a test upload.",
    },
  };
}

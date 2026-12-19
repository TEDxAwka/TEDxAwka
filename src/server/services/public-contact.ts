import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import { connectToDatabase } from "@/server/db/connection";
import { ContactMessageModel } from "@/server/db/models/contact-message";
import { EventModel } from "@/server/db/models/event";
import { enforcePublicRateLimit } from "@/server/services/public-rate-limit";

const contactSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.email().max(320),
  phone: z.string().trim().max(50),
  subject: z.string().trim().max(220),
  message: z.string().trim().min(5).max(5000),
  website: z.string().optional(),
});

export async function submitContactMessage(raw: unknown, ipAddress: string): Promise<{ notificationSent: boolean }> {
  const input = contactSchema.parse(raw);
  if (input.website) return { notificationSent: false };
  await enforcePublicRateLimit(`contact:${ipAddress}`, 5, 10 * 60_000, "Too many messages. Please try again in a few minutes.");
  await connectToDatabase();
  const event = await EventModel.findOne({ status: "published" }).sort({ date: 1 }).select({ email: 1, name: 1 }).lean();
  await ContactMessageModel.create({ name: `${input.firstName} ${input.lastName}`.trim(), email: input.email.toLowerCase(), phone: input.phone || undefined, subject: input.subject || undefined, message: input.message, ipAddress, status: "new" });

  if (!env.RESEND_API_KEY || !event?.email) return { notificationSent: false };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [event.email],
        reply_to: input.email.toLowerCase(),
        subject: `Website contact: ${input.subject || input.firstName + " " + input.lastName}`,
        text: `A new message was sent through the ${event.name} website.\n\nName: ${input.firstName} ${input.lastName}\nEmail: ${input.email}\nPhone: ${input.phone || "Not provided"}\nSubject: ${input.subject || "Not provided"}\n\n${input.message}`,
      }),
      signal: AbortSignal.timeout(8_000),
    });
    return { notificationSent: response.ok };
  } catch {
    // The message is already safely stored; email delivery can be retried operationally.
    return { notificationSent: false };
  }
}

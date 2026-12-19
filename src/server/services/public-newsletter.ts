import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { NewsletterSubscriberModel } from "@/server/db/models/newsletter-subscriber";
import { enforcePublicRateLimit } from "@/server/services/public-rate-limit";

const newsletterSchema = z.object({
  email: z.email().trim().toLowerCase().max(320),
  website: z.string().optional(),
});

export async function subscribeToNewsletter(raw: unknown, ipAddress: string): Promise<void> {
  const input = newsletterSchema.parse(raw);
  if (input.website) return;

  await enforcePublicRateLimit(`newsletter:${ipAddress}`, 5, 10 * 60_000, "Too many signup attempts. Please try again in a few minutes.");

  await connectToDatabase();
  await NewsletterSubscriberModel.updateOne(
    { email: input.email },
    { $unset: { unsubscribedAt: 1 }, $setOnInsert: { email: input.email } },
    { upsert: true, runValidators: true },
  );
}

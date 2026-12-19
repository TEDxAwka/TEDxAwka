import "server-only";
import { createHash } from "node:crypto";
import { connectToDatabase } from "@/server/db/connection";
import { PublicRateLimitModel } from "@/server/db/models/public-rate-limit";

export async function enforcePublicRateLimit(key: string, limit: number, windowMs: number, message: string): Promise<void> {
  await connectToDatabase();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);
  const opaqueKey = createHash("sha256").update(key || "unknown").digest("hex");
  const current = await PublicRateLimitModel.findOneAndUpdate(
    { key: opaqueKey, expiresAt: { $gt: now }, count: { $lt: limit } },
    { $inc: { count: 1 } },
    { new: true },
  ).lean();
  if (current) return;

  const reset = await PublicRateLimitModel.findOneAndUpdate(
    { key: opaqueKey, expiresAt: { $lte: now } },
    { $set: { count: 1, expiresAt } },
    { new: true },
  ).lean();
  if (reset) return;

  try {
    await PublicRateLimitModel.create({ key: opaqueKey, count: 1, expiresAt });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      const raced = await PublicRateLimitModel.findOneAndUpdate(
        { key: opaqueKey, expiresAt: { $gt: now }, count: { $lt: limit } },
        { $inc: { count: 1 } },
        { new: true },
      ).lean();
      if (raced) return;
      throw new Error(message);
    }
    throw error;
  }
}

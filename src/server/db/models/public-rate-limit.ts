import mongoose, { Schema } from "mongoose";

export interface PublicRateLimitRecord {
  key: string;
  count: number;
  expiresAt: Date;
}

const publicRateLimitSchema = new Schema<PublicRateLimitRecord>({
  key: { type: String, required: true },
  count: { type: Number, required: true, default: 1 },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });
publicRateLimitSchema.index({ key: 1 }, { unique: true });
publicRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PublicRateLimitModel = (mongoose.models.PublicRateLimit as mongoose.Model<PublicRateLimitRecord> | undefined)
  ?? mongoose.model<PublicRateLimitRecord>("PublicRateLimit", publicRateLimitSchema, "publicratelimits");

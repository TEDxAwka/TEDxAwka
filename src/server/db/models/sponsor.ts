import mongoose, { Schema, Types } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface SponsorRecord {
  name: string; tier?: string; eventId?: Types.ObjectId; logoMediaId?: Types.ObjectId; websiteUrl?: string; description?: string;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const sponsorSchema = new Schema<SponsorRecord>({
  name: { type: String, required: true, trim: true, maxlength: 180 }, tier: String,
  eventId: { type: Schema.Types.ObjectId, ref: "Event" },
  logoMediaId: { type: Schema.Types.ObjectId, ref: "Media" }, websiteUrl: String, description: String,
  ...contentFields,
}, timestamps);
sponsorSchema.index({ status: 1, sortOrder: 1 });
export const SponsorModel = (mongoose.models.Sponsor as mongoose.Model<SponsorRecord> | undefined)
  ?? mongoose.model<SponsorRecord>("Sponsor", sponsorSchema, "sponsors");

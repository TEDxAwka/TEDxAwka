import mongoose, { Schema } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface SpeakerRecord {
  name: string; slug: string; title?: string; talkTitle?: string; bio?: string; bioJson?: Record<string, unknown>;
  photoUrl?: string; socialLinks: Record<string, string>;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const speakerSchema = new Schema<SpeakerRecord>({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  title: String, talkTitle: String, bio: String, bioJson: Schema.Types.Mixed, photoUrl: String,
  socialLinks: { type: Schema.Types.Mixed, default: {} }, ...contentFields,
}, timestamps);
speakerSchema.index({ status: 1, sortOrder: 1 });
export const SpeakerModel = (mongoose.models.Speaker as mongoose.Model<SpeakerRecord> | undefined)
  ?? mongoose.model<SpeakerRecord>("Speaker", speakerSchema, "speakers");

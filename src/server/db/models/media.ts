import mongoose, { Schema, Types } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface MediaRecord {
  uploadedBy?: Types.ObjectId; eventId?: Types.ObjectId; filename: string; storageKey: string; mimeType: string;
  sizeBytes: number; altText?: string; status: "draft" | "published" | "archived"; sortOrder: number;
}

const mediaSchema = new Schema<MediaRecord>({
  uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
  eventId: { type: Schema.Types.ObjectId, ref: "Event" },
  filename: { type: String, required: true, maxlength: 255 }, storageKey: { type: String, required: true, unique: true },
  mimeType: { type: String, required: true, maxlength: 120 }, sizeBytes: { type: Number, required: true, min: 0, validate: Number.isInteger },
  altText: { type: String, maxlength: 240 }, ...contentFields,
}, timestamps);
mediaSchema.index({ status: 1, sortOrder: 1 });
export const MediaModel = (mongoose.models.Media as mongoose.Model<MediaRecord> | undefined)
  ?? mongoose.model<MediaRecord>("Media", mediaSchema, "media");

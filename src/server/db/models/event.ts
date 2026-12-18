import mongoose, { Schema } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface EventRecord {
  name: string; slug: string; date: Date; venue: string; address?: string;
  phone?: string; email?: string; socialLinks: Record<string, string>;
  heroTitle?: string; heroSubtitle?: string; description?: string;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const eventSchema = new Schema<EventRecord>({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  date: { type: Date, required: true }, venue: { type: String, required: true, trim: true },
  address: String, phone: String, email: String,
  socialLinks: { type: Schema.Types.Mixed, default: {} },
  heroTitle: String, heroSubtitle: String, description: String,
  ...contentFields,
}, timestamps);
eventSchema.index({ status: 1, sortOrder: 1 });
export const EventModel = (mongoose.models.Event as mongoose.Model<EventRecord> | undefined)
  ?? mongoose.model<EventRecord>("Event", eventSchema, "events");

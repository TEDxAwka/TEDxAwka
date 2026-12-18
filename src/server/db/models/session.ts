import mongoose, { Schema, Types } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface SessionRecord {
  eventId: Types.ObjectId; speakerId?: Types.ObjectId; title: string; sessionType?: string; description?: string;
  startsAt: Date; endsAt?: Date; location?: string;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const sessionSchema = new Schema<SessionRecord>({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  speakerId: { type: Schema.Types.ObjectId, ref: "Speaker" },
  title: { type: String, required: true, trim: true, maxlength: 200 }, sessionType: String, description: String,
  startsAt: { type: Date, required: true }, endsAt: Date, location: String, ...contentFields,
}, timestamps);
sessionSchema.index({ eventId: 1, startsAt: 1 });
sessionSchema.index({ status: 1, sortOrder: 1 });
export const SessionModel = (mongoose.models.Session as mongoose.Model<SessionRecord> | undefined)
  ?? mongoose.model<SessionRecord>("Session", sessionSchema, "sessions");

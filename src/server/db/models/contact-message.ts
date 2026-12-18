import mongoose, { Schema } from "mongoose";

export interface ContactMessageRecord {
  name: string; email: string; subject?: string; message: string; status: "new" | "read" | "archived";
}

const contactMessageSchema = new Schema<ContactMessageRecord>({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 320 },
  subject: { type: String, maxlength: 220 }, message: { type: String, required: true },
  status: { type: String, enum: ["new", "read", "archived"], default: "new" },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
contactMessageSchema.index({ status: 1, createdAt: -1 });
export const ContactMessageModel = (mongoose.models.ContactMessage as mongoose.Model<ContactMessageRecord> | undefined)
  ?? mongoose.model<ContactMessageRecord>("ContactMessage", contactMessageSchema, "contactmessages");

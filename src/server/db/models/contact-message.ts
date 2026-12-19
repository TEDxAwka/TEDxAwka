import mongoose, { Schema } from "mongoose";

export interface ContactMessageRecord {
  name: string; email: string; phone?: string; subject?: string; message: string; ipAddress?: string; status: "new" | "read" | "archived"; createdAt: Date;
}

const contactMessageSchema = new Schema<ContactMessageRecord>({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 320 }, phone: { type: String, maxlength: 50 },
  subject: { type: String, maxlength: 220 }, message: { type: String, required: true },
  ipAddress: { type: String, maxlength: 80 },
  status: { type: String, enum: ["new", "read", "archived"], default: "new" },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ ipAddress: 1, createdAt: -1 });
export const ContactMessageModel = (mongoose.models.ContactMessage as mongoose.Model<ContactMessageRecord> | undefined)
  ?? mongoose.model<ContactMessageRecord>("ContactMessage", contactMessageSchema, "contactmessages");

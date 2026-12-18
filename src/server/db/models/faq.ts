import mongoose, { Schema } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface FaqRecord {
  question: string; answer: string; status: "draft" | "published" | "archived"; sortOrder: number;
}

const faqSchema = new Schema<FaqRecord>({
  question: { type: String, required: true, trim: true, maxlength: 300 },
  answer: { type: String, required: true }, ...contentFields,
}, timestamps);
faqSchema.index({ status: 1, sortOrder: 1 });
export const FaqModel = (mongoose.models.Faq as mongoose.Model<FaqRecord> | undefined)
  ?? mongoose.model<FaqRecord>("Faq", faqSchema, "faqs");

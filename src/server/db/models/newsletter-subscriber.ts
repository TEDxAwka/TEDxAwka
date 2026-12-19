import mongoose, { Schema } from "mongoose";
import { timestamps } from "./shared";

export interface NewsletterSubscriberRecord { email: string; unsubscribedAt?: Date; createdAt?: Date; updatedAt?: Date; }

const newsletterSubscriberSchema = new Schema<NewsletterSubscriberRecord>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 320 },
  unsubscribedAt: Date,
}, timestamps);
newsletterSubscriberSchema.index({ unsubscribedAt: 1, createdAt: -1 });
export const NewsletterSubscriberModel = (mongoose.models.NewsletterSubscriber as mongoose.Model<NewsletterSubscriberRecord> | undefined)
  ?? mongoose.model<NewsletterSubscriberRecord>("NewsletterSubscriber", newsletterSubscriberSchema, "newslettersubscribers");

import mongoose, { Schema } from "mongoose";
import { timestamps } from "./shared";

export interface NewsletterSubscriberRecord { email: string; unsubscribedAt?: Date; }

const newsletterSubscriberSchema = new Schema<NewsletterSubscriberRecord>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 320 },
  unsubscribedAt: Date,
}, timestamps);
export const NewsletterSubscriberModel = (mongoose.models.NewsletterSubscriber as mongoose.Model<NewsletterSubscriberRecord> | undefined)
  ?? mongoose.model<NewsletterSubscriberRecord>("NewsletterSubscriber", newsletterSubscriberSchema, "newslettersubscribers");

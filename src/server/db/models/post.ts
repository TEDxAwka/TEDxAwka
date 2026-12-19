import mongoose, { Schema, Types } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface PostRecord {
  authorId?: Types.ObjectId; title: string; slug: string; category?: string; excerpt?: string;
  bodyJson: Record<string, unknown>; bodyHtml: string; coverImageUrl?: string; publishedAt?: Date;
  status: "draft" | "published" | "archived"; sortOrder: number; createdAt?: Date; updatedAt?: Date;
}

const postSchema = new Schema<PostRecord>({
  authorId: { type: Schema.Types.ObjectId, ref: "User" },
  title: { type: String, required: true, trim: true, maxlength: 220 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  category: String, excerpt: String, bodyJson: { type: Schema.Types.Mixed, default: {} }, bodyHtml: { type: String, default: "" },
  coverImageUrl: String, publishedAt: Date, ...contentFields,
}, timestamps);
postSchema.index({ status: 1, sortOrder: 1 });
export const PostModel = (mongoose.models.Post as mongoose.Model<PostRecord> | undefined)
  ?? mongoose.model<PostRecord>("Post", postSchema, "posts");

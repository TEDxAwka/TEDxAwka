import mongoose, { Schema } from "mongoose";
import { timestamps } from "./shared";

export type UserRole = "admin" | "editor";
export interface UserRecord {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
}

const userSchema = new Schema<UserRecord>({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 320 },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "editor"], default: "editor", required: true },
  isActive: { type: Boolean, default: true },
}, timestamps);
export const UserModel = (mongoose.models.User as mongoose.Model<UserRecord> | undefined)
  ?? mongoose.model<UserRecord>("User", userSchema, "users");

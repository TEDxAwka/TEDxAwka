import mongoose, { Schema } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface TeamMemberRecord {
  name: string; roleTitle: string; bio?: string; photoUrl?: string; groupName?: string; linkedinUrl?: string;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const teamMemberSchema = new Schema<TeamMemberRecord>({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  roleTitle: { type: String, required: true, trim: true, maxlength: 160 }, bio: String, photoUrl: String,
  groupName: { type: String, trim: true, maxlength: 120 }, linkedinUrl: String,
  ...contentFields,
}, timestamps);
teamMemberSchema.index({ status: 1, sortOrder: 1 });
export const TeamMemberModel = (mongoose.models.TeamMember as mongoose.Model<TeamMemberRecord> | undefined)
  ?? mongoose.model<TeamMemberRecord>("TeamMember", teamMemberSchema, "teammembers");

import mongoose, { Schema, Types } from "mongoose";

export interface SettingRecord { key: string; value: unknown; updatedBy?: Types.ObjectId; }

const settingSchema = new Schema<SettingRecord>({
  key: { type: String, required: true, unique: true, trim: true, maxlength: 160 },
  value: { type: Schema.Types.Mixed, required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: { createdAt: false, updatedAt: true }, versionKey: false });
export const SettingModel = (mongoose.models.Setting as mongoose.Model<SettingRecord> | undefined)
  ?? mongoose.model<SettingRecord>("Setting", settingSchema, "settings");

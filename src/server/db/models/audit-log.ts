import mongoose, { Schema, Types } from "mongoose";

export interface AuditLogRecord {
  actorId?: Types.ObjectId; action: string; entityType: string; entityId?: string;
  before?: unknown; after?: unknown; ipAddress?: string; userAgent?: string; createdAt: Date;
}

const auditLogSchema = new Schema<AuditLogRecord>({
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
  action: { type: String, required: true, maxlength: 160 },
  entityType: { type: String, required: true, maxlength: 120 }, entityId: String,
  before: Schema.Types.Mixed, after: Schema.Types.Mixed, ipAddress: String, userAgent: String,
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
export const AuditLogModel = (mongoose.models.AuditLog as mongoose.Model<AuditLogRecord> | undefined)
  ?? mongoose.model<AuditLogRecord>("AuditLog", auditLogSchema, "auditlogs");

import "server-only";
import { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connection";
import { AuditLogModel } from "@/server/db/models/audit-log";

export type AuditEntry = {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
  ipAddress?: string;
  userAgent?: string;
};

export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  await connectToDatabase();
  await AuditLogModel.create({ ...entry, actorId: new Types.ObjectId(entry.actorId) });
}

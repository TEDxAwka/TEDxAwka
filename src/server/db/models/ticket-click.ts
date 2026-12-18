import mongoose, { Schema, Types } from "mongoose";

export interface TicketClickRecord {
  ticketTypeId: Types.ObjectId; referrer?: string; userAgent?: string; createdAt: Date;
}

const ticketClickSchema = new Schema<TicketClickRecord>({
  ticketTypeId: { type: Schema.Types.ObjectId, ref: "TicketType", required: true },
  referrer: String, userAgent: String,
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });
ticketClickSchema.index({ ticketTypeId: 1, createdAt: 1 });
export const TicketClickModel = (mongoose.models.TicketClick as mongoose.Model<TicketClickRecord> | undefined)
  ?? mongoose.model<TicketClickRecord>("TicketClick", ticketClickSchema, "ticketclicks");

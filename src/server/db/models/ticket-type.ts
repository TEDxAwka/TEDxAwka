import mongoose, { Schema, Types } from "mongoose";
import { contentFields, timestamps } from "./shared";

export interface TicketTypeRecord {
  eventId: Types.ObjectId; name: string; description?: string; benefits: string[]; priceKobo: number;
  checkoutUrl?: string; salesStartAt?: Date; salesEndAt?: Date;
  status: "draft" | "published" | "archived"; sortOrder: number;
}

const ticketTypeSchema = new Schema<TicketTypeRecord>({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 }, description: String,
  benefits: { type: [String], default: [] }, priceKobo: { type: Number, required: true, min: 0, validate: Number.isInteger },
  checkoutUrl: { type: String, validate: { validator: (value: string | undefined) => value === undefined || /^https:\/\//.test(value), message: "Checkout URL must use HTTPS" } },
  salesStartAt: Date, salesEndAt: Date, ...contentFields,
}, timestamps);
ticketTypeSchema.index({ status: 1, sortOrder: 1 });
ticketTypeSchema.index({ eventId: 1, name: 1 }, { unique: true });
export const TicketTypeModel = (mongoose.models.TicketType as mongoose.Model<TicketTypeRecord> | undefined)
  ?? mongoose.model<TicketTypeRecord>("TicketType", ticketTypeSchema, "tickettypes");

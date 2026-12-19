import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { SettingModel } from "@/server/db/models/setting";
import { writeAuditLog } from "@/server/services/audit";

const linkNames = ["instagram", "facebook", "youtube", "linkedin", "x"] as const;
const settingsSchema = z.object({
  footerCopy: z.string().trim().max(500),
  socialLinks: z.record(z.string(), z.string().trim().url().or(z.literal(""))).superRefine((links, ctx) => {
    for (const [key, value] of Object.entries(links)) {
      if (!linkNames.includes(key as (typeof linkNames)[number])) ctx.addIssue({ code: "custom", path: [key], message: "Unsupported social link." });
      if (value) {
        try { if (new URL(value).protocol !== "https:") ctx.addIssue({ code: "custom", path: [key], message: "Social links must use HTTPS." }); }
        catch { /* URL validation above reports malformed values. */ }
      }
    }
  }),
  seoTitle: z.string().trim().max(160),
  seoDescription: z.string().trim().max(320),
  tedxProgrammeDescription: z.string().trim().max(1000),
  footerLicenseStatement: z.string().trim().max(1000),
  aboutIntro: z.string().trim().max(1000),
  vision: z.string().trim().max(1500),
  mission: z.string().trim().max(1500),
  aboutStory: z.string().trim().max(3000),
  aboutVideoUrl: z.union([z.literal(""), z.string().url()]),
  contactPhotoUrl: z.union([z.literal(""), z.string().url()]),
});

export type AdminSettings = z.infer<typeof settingsSchema>;

const defaults: AdminSettings = { footerCopy: "", socialLinks: { instagram: "", facebook: "", youtube: "", linkedin: "", x: "" }, seoTitle: "", seoDescription: "", tedxProgrammeDescription: "", footerLicenseStatement: "", aboutIntro: "", vision: "", mission: "", aboutStory: "", aboutVideoUrl: "", contactPhotoUrl: "" };

export async function getAdminSettings(): Promise<AdminSettings> {
  await connectToDatabase();
  const setting = await SettingModel.findOne({ key: "site-content" }).lean();
  const parsed = settingsSchema.partial().safeParse(setting?.value);
  if (!parsed.success) return defaults;
  return { ...defaults, ...parsed.data, socialLinks: { ...defaults.socialLinks, ...(parsed.data.socialLinks ?? {}) } };
}

export async function saveAdminSettings(raw: unknown, actorId: string): Promise<void> {
  const input = settingsSchema.parse(raw);
  if (input.aboutVideoUrl && !["youtube.com", "www.youtube.com", "youtu.be", "player.vimeo.com", "vimeo.com"].includes(new URL(input.aboutVideoUrl).hostname)) throw new Error("About video must use YouTube or Vimeo.");
  if (input.contactPhotoUrl && new URL(input.contactPhotoUrl).protocol !== "https:") throw new Error("Contact photo URL must use HTTPS.");
  await connectToDatabase();
  const existing = await SettingModel.findOne({ key: "site-content" }).lean();
  const before = existing?.value && typeof existing.value === "object" ? existing.value : {};
  const saved = await SettingModel.findOneAndUpdate({ key: "site-content" }, { $set: { value: { ...before, ...input }, updatedBy: actorId }, $setOnInsert: { key: "site-content" } }, { upsert: true, new: true, runValidators: true }).lean();
  await writeAuditLog({ actorId, action: "settings.updated", entityType: "setting", entityId: saved?._id.toString() ?? "site-content", before: { ...defaults, ...before }, after: input });
}

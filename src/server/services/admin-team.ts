import "server-only";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { TeamMemberModel } from "@/server/db/models/team-member";
import { writeAuditLog } from "@/server/services/audit";

const photoSchema = z.union([z.literal(""), z.string().url(), z.string().regex(/^\/api\/media\/[a-f\d]{24}\/file$/i)]);
const inputSchema = z.object({ id: z.union([z.string().regex(/^[a-f\d]{24}$/i), z.literal("")]), name: z.string().trim().min(1).max(160), roleTitle: z.string().trim().min(1).max(160), groupName: z.string().trim().max(120), linkedinUrl: z.union([z.literal(""), z.string().url()]), bio: z.string().trim().max(3000), photoUrl: photoSchema, sortOrder: z.coerce.number().int().min(0).max(100_000), status: z.enum(["draft", "published", "archived"]) });
export type AdminTeamMember = { id: string; name: string; roleTitle: string; groupName: string; linkedinUrl: string; bio: string; photoUrl: string; status: "draft" | "published" | "archived"; sortOrder: number };

export async function getAdminTeam(): Promise<AdminTeamMember[]> {
  await connectToDatabase();
  const members = await TeamMemberModel.find().sort({ sortOrder: 1, name: 1 }).lean();
  return members.map((member) => ({ id: member._id.toString(), name: member.name, roleTitle: member.roleTitle, groupName: member.groupName ?? "Planning Team & Team Leads", linkedinUrl: member.linkedinUrl ?? "", bio: member.bio ?? "", photoUrl: member.photoUrl ?? "", status: member.status, sortOrder: member.sortOrder }));
}

export async function saveAdminTeamMember(raw: unknown, actorId: string): Promise<string> {
  const input = inputSchema.parse(raw);
  if (input.photoUrl.startsWith("http") && new URL(input.photoUrl).protocol !== "https:") throw new Error("Team photo URL must use HTTPS.");
  if (input.linkedinUrl && new URL(input.linkedinUrl).protocol !== "https:") throw new Error("Team social links must use HTTPS.");
  await connectToDatabase();
  const existing = input.id ? await TeamMemberModel.findById(input.id).lean() : null;
  if (input.id && !existing) throw new Error("That team member no longer exists.");
  const update = { name: input.name, roleTitle: input.roleTitle, groupName: input.groupName || undefined, linkedinUrl: input.linkedinUrl || undefined, bio: input.bio || undefined, photoUrl: input.photoUrl || undefined, sortOrder: input.sortOrder, status: input.status };
  const saved = existing ? await TeamMemberModel.findByIdAndUpdate(input.id, { $set: update }, { new: true, runValidators: true }).lean() : await TeamMemberModel.create(update);
  if (!saved) throw new Error("The team member could not be saved.");
  await writeAuditLog({ actorId, action: input.status === "archived" ? "team_member.archived" : input.status === "published" ? (existing ? "team_member.updated_and_published" : "team_member.created_and_published") : (existing ? "team_member.saved_draft" : "team_member.created_draft"), entityType: "teamMember", entityId: saved._id.toString(), before: existing ? { name: existing.name, roleTitle: existing.roleTitle, status: existing.status } : undefined, after: { name: saved.name, roleTitle: saved.roleTitle, status: saved.status } });
  return saved._id.toString();
}

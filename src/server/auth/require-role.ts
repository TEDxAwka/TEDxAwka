import "server-only";
import { redirect } from "next/navigation";
import { auth } from "./config";
import type { UserRole } from "@/server/db/models/user";
import { isRoleAllowed } from "@/lib/roles";

export async function requireRole(...roles: UserRole[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!isRoleAllowed(session.user.role, roles)) redirect("/admin/forbidden");
  return session.user;
}

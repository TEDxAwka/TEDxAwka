import "server-only";
import { redirect } from "next/navigation";
import { auth } from "./config";
import type { UserRole } from "@/server/db/models/user";

export async function requireRole(...roles: UserRole[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!roles.includes(session.user.role)) redirect("/admin/forbidden");
  return session.user;
}

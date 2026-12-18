import "server-only";
import { verifyPassword } from "@/server/auth/password";
import { connectToDatabase } from "@/server/db/connection";
import { UserModel } from "@/server/db/models/user";

export async function authenticateUser(email: string, password: string) {
  await connectToDatabase();
  const user = await UserModel.findOne({ email: email.toLowerCase(), isActive: true })
    .select({ name: 1, email: 1, role: 1, passwordHash: 1 }).lean();
  if (!user || !(await verifyPassword(password, user.passwordHash))) return null;
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
}

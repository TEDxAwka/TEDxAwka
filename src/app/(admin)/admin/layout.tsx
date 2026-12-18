import { requireRole } from "@/server/auth/require-role";
import { AdminNavigation } from "@/components/admin/admin-navigation";
import "./admin.css";
import "./collection-editor.css";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireRole("admin", "editor");
  return (
    <div className="admin-layout">
      <AdminNavigation name={user.name ?? "Admin User"} />
      <div className="admin-main">{children}</div>
    </div>
  );
}

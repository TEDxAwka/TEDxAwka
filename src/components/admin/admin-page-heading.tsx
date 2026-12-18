import { requireRole } from "@/server/auth/require-role";

export async function AdminPageHeading({ breadcrumb, title }: { breadcrumb: string; title: string }) {
  const user = await requireRole("admin", "editor");
  return <header className="collection-page-heading"><div><p>{breadcrumb}</p><h1>{title}</h1></div><div className="collection-page-controls"><span className="collection-search">⌕ &nbsp; Search</span><span aria-hidden="true">♧</span><strong>{user.name ?? "Admin User"}<small>{user.role}</small></strong></div></header>;
}

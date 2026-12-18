import { requireRole } from "@/server/auth/require-role";
import Link from "next/link";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireRole("admin", "editor");
  return (
    <div>
      <header>
        <Link href="/admin">TEDxAwka CMS</Link>
        <span>{user.name}</span>
      </header>
      <aside aria-label="Admin sidebar">
        <nav aria-label="Admin navigation">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/events">Events</Link>
          <Link href="/admin/speakers">Speakers</Link>
          <Link href="/admin/programme">Programme</Link>
          <Link href="/admin/news">News</Link>
          <Link href="/admin/sponsors">Sponsors</Link>
          <Link href="/admin/tickets">Tickets</Link>
          <Link href="/admin/media">Media</Link>
          <Link href="/admin/settings">Settings</Link>
        </nav>
      </aside>
      {children}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  ["Overview", "/admin", "⌂"],
  ["Events", "/admin/events", "▦"],
  ["Speakers", "/admin/speakers", "◉"],
  ["Programme", "/admin/programme", "▤"],
  ["News & Updates", "/admin/news", "▧"],
  ["Sponsors", "/admin/sponsors", "◇"],
  ["Tickets", "/admin/tickets", "▱"],
  ["Media Library", "/admin/media", "▣"],
  ["Team", "/admin/team", "♙"],
  ["FAQs", "/admin/faqs", "?"],
  ["Inbox", "/admin/inbox", "✉"],
  ["Website Settings", "/admin/settings", "⚙"],
] as const;

export function AdminNavigation({ name }: { name: string }) {
  const pathname = usePathname();
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  return (
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/admin"><span>TED</span> xAwka</Link>
      <p className="admin-sidebar-label">EVENT MANAGEMENT</p>
      <nav aria-label="Admin navigation">
        {items.map(([label, href, icon]) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return <Link key={href} className={active ? "active" : ""} href={href} aria-current={active ? "page" : undefined}><span aria-hidden="true">{icon}</span>{label}</Link>;
        })}
      </nav>
      <div className="admin-profile"><span>{initials}</span><div><strong>{name}</strong><small>TEDxAwka team</small></div></div>
    </aside>
  );
}

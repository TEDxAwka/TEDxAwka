import Link from "next/link";
import { EventManager } from "@/components/admin/event-manager";
import { requireRole } from "@/server/auth/require-role";
import { getAdminEvents } from "@/server/services/admin-events";
import "./events.css";

type PageProps = { searchParams: Promise<{ event?: string; new?: string; saved?: string; error?: string }> };

export default async function EventsAdminPage({ searchParams }: PageProps) {
  const [events, query, user] = await Promise.all([getAdminEvents(), searchParams, requireRole("admin", "editor")]);
  const selected = query.event ? events.find((event) => event.id === query.event) : undefined;
  return (
    <main className="event-admin-page">
      <header className="event-page-heading">
        <p>CONTENT / EVENTS</p>
        <h1>Events</h1>
        <div className="event-page-controls"><span className="event-search-control">⌕ &nbsp; Search</span><span aria-hidden="true">♧</span><strong>{user.name ?? "Admin User"}<small>{user.role}</small></strong></div>
      </header>
      <div className="event-workspace">
        <section className="event-banner"><div><p>TEDxAWKA / MANAGEMENT</p><h2>Events</h2><span>Manage yearly editions, event dates, venues, themes and public event details.</span></div><Link href="/admin/events?new=1">Create event</Link></section>
        {query.saved ? <p className="event-notice" role="status">Event {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}
        {query.error ? <p className="event-error" role="alert">{query.error}</p> : null}
        <EventManager events={events} selected={selected} creating={query.new === "1" || !selected} />
        <footer className="event-page-footer">TEDxAwka content management</footer>
      </div>
    </main>
  );
}

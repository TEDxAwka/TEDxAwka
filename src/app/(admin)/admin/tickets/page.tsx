import Link from "next/link";
import { getAdminTicketData } from "@/server/services/admin-tickets";
import { TicketManager } from "@/components/admin/ticket-manager";
import "./tickets.css";

type PageProps = {
  searchParams: Promise<{ ticket?: string; new?: string; saved?: string; error?: string }>;
};

export default async function TicketsAdminPage({ searchParams }: PageProps) {
  const [data, query] = await Promise.all([getAdminTicketData(), searchParams]);
  const selected = query.ticket ? data.tickets.find((ticket) => ticket.id === query.ticket) : undefined;

  return (
    <main className="ticket-admin-page">
      <header className="ticket-page-heading">
        <p>EVENT / TICKETS</p>
        <h1>Tickets</h1>
        <div className="ticket-page-controls"><input aria-label="Search tickets" placeholder="⌕   Search" /><span aria-hidden="true">♧</span></div>
      </header>
      <div className="ticket-workspace">
        <section className="ticket-banner">
          <div>
            <p>TEDxAWKA / MANAGEMENT</p>
            <h2>Tickets</h2>
            <span>Set ticket prices and connect each ticket to its Moniepoint checkout link.</span>
          </div>
          <Link href="/admin/tickets?new=1">Add ticket type</Link>
        </section>
        {query.saved ? <p className="ticket-notice" role="status">Ticket {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}
        {query.error ? <p className="ticket-error" role="alert">{query.error}</p> : null}
        {!data.events.length ? (
          <section className="ticket-empty"><h2>Create an event first</h2><p>Ticket types must belong to an event. Add an event before creating tickets.</p><Link href="/admin/events">Go to Events</Link></section>
        ) : (
          <TicketManager
            tickets={data.tickets}
            events={data.events}
            selected={selected}
            creating={query.new === "1" || !selected}
          />
        )}
        <footer className="ticket-page-footer">TEDxAwka content management</footer>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminTicket } from "@/server/services/admin-tickets";
import { saveTicketAction } from "@/app/(admin)/admin/tickets/actions";

type EventOption = { id: string; name: string };

export function TicketManager({
  tickets,
  events,
  selected,
  creating,
}: {
  tickets: AdminTicket[];
  events: EventOption[];
  selected?: AdminTicket;
  creating: boolean;
}) {
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => tickets.filter((ticket) => {
    const matchesStatus = filter === "ALL" || ticket.status.toUpperCase() === filter;
    return matchesStatus && `${ticket.name} ${ticket.eventName}`.toLowerCase().includes(search.toLowerCase());
  }), [tickets, filter, search]);
  const editorTicket = creating ? undefined : selected;
  const selectedEventId = editorTicket?.eventId ?? events[0]?.id ?? "";

  return (
    <div className="ticket-records-editor">
      <section className="ticket-records">
        <div className="ticket-filter-row" aria-label="Ticket status filters">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((value) => (
            <button key={value} className={filter === value ? "active" : ""} type="button" onClick={() => setFilter(value)}>{value}</button>
          ))}
          <label className="ticket-filter-search"><span className="sr-only">Search tickets</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search and filter records" /></label>
        </div>
        <div className="ticket-table-card">
          <div className="ticket-table-title"><h2>{filter === "ALL" ? "All records" : `${filter[0]}${filter.slice(1).toLowerCase()} records`}</h2><span>Search · Filter · Sort</span></div>
          <div className="ticket-table-scroll">
            <table>
              <thead><tr><th>Ticket type</th><th>Price</th><th>Sales window</th><th>Checkout link</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map((ticket) => (
                  <tr key={ticket.id} className={selected?.id === ticket.id ? "ticket-row-selected" : ""}>
                    <td><Link href={`/admin/tickets?ticket=${ticket.id}`}>{ticket.name}<small>{ticket.eventName} · {ticket.clicks} clicks</small></Link></td>
                    <td>{formatNaira(ticket.priceKobo)}</td>
                    <td>{formatWindow(ticket.salesStartAt, ticket.salesEndAt)}</td>
                    <td>{ticket.checkoutUrl ? "Moniepoint link" : "Not set"}</td>
                    <td><span className={`ticket-status ${ticket.status}`}>{ticket.status}</span></td>
                  </tr>
                ))}
                {!filtered.length ? <tr><td className="ticket-no-records" colSpan={5}>No ticket records match this filter.</td></tr> : null}
              </tbody>
            </table>
          </div>
          <p className="ticket-record-count">{String(filtered.length).padStart(2, "0")} records shown</p>
        </div>
      </section>
      <TicketEditor ticket={editorTicket} events={events} selectedEventId={selectedEventId} />
    </div>
  );
}

function TicketEditor({ ticket, events, selectedEventId }: { ticket?: AdminTicket; events: EventOption[]; selectedEventId: string }) {
  const [preview, setPreview] = useState(false);
  const [previewData, setPreviewData] = useState({ name: "", price: "", description: "", benefits: "" });
  const isEditing = Boolean(ticket);

  function openPreview(form: HTMLFormElement | null) {
    if (!form) return;
    const values = new FormData(form);
    setPreviewData({
      name: String(values.get("name") ?? "Untitled ticket"),
      price: String(values.get("priceNaira") ?? "0"),
      description: String(values.get("description") ?? ""),
      benefits: String(values.get("benefits") ?? ""),
    });
    setPreview(true);
  }

  return (
    <section className="ticket-editor" aria-labelledby="ticket-editor-title">
      <h2 id="ticket-editor-title">{isEditing ? "Tickets details" : "New ticket type"}</h2>
      <form action={saveTicketAction}>
        <input type="hidden" name="id" value={ticket?.id ?? ""} />
        <input type="hidden" name="sortOrder" value={ticket?.sortOrder ?? 0} />
        <label>Event<select name="eventId" defaultValue={selectedEventId} required>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label>
        <label>Name / title<input name="name" defaultValue={ticket?.name ?? ""} maxLength={120} required placeholder="e.g. Regular" /></label>
        <label>Category / type<input value="Event admission" readOnly aria-label="Category / type" /></label>
        <div className="ticket-editor-grid">
          <label>Price (₦)<input name="priceNaira" type="number" min="0" step="1" defaultValue={ticket ? ticket.priceKobo / 100 : ""} required /></label>
          <label>Sort order<input type="number" value={ticket?.sortOrder ?? 0} readOnly aria-label="Sort order" /></label>
        </div>
        <label>Sales start<input name="salesStartAt" type="datetime-local" defaultValue={ticket?.salesStartAt ?? ""} /></label>
        <label>Sales end<input name="salesEndAt" type="datetime-local" defaultValue={ticket?.salesEndAt ?? ""} /></label>
        <label>Description<textarea name="description" rows={3} defaultValue={ticket?.description ?? ""} maxLength={2000} /></label>
        <label>Benefits <span className="ticket-label-note">one per line</span><textarea name="benefits" rows={3} defaultValue={ticket?.benefits.join("\n") ?? ""} maxLength={4000} /></label>
        <label>Moniepoint checkout URL<input name="checkoutUrl" type="url" inputMode="url" placeholder="https://…" defaultValue={ticket?.checkoutUrl ?? ""} /></label>
        <p className="ticket-editor-hint">Create a checkout/payment link in your Moniepoint Business account for this ticket, then paste its HTTPS URL here. Check that the checkout amount and currency match the ticket above. Leave blank to keep booking disabled.</p>
        {ticket?.checkoutUrl ? <a className="ticket-checkout-preview" href={ticket.checkoutUrl} target="_blank" rel="noreferrer">Open saved checkout link ↗</a> : null}
        <div className="ticket-editor-actions">
          <button type="submit" name="actionStatus" value="draft" className="ticket-button-secondary">Save draft</button>
          <button type="button" className="ticket-button-secondary" onClick={(event) => openPreview(event.currentTarget.form)}>Preview</button>
          <button type="submit" name="actionStatus" value="published" className="ticket-button-primary">Publish</button>
        </div>
      </form>
      {preview ? (
        <div className="ticket-preview-backdrop" role="presentation" onClick={() => setPreview(false)}>
          <section className="ticket-preview" role="dialog" aria-modal="true" aria-labelledby="ticket-preview-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="ticket-preview-close" onClick={() => setPreview(false)} aria-label="Close preview">×</button>
            <p>PUBLIC TICKET PREVIEW</p>
            <h2 id="ticket-preview-title">{previewData.name || "Untitled ticket"}</h2>
            <strong>{formatNaira((Number(previewData.price) || 0) * 100)}</strong>
            {previewData.description ? <p>{previewData.description}</p> : null}
            {previewData.benefits.split("\n").map((benefit) => benefit.trim()).filter(Boolean).length ? <ul>{previewData.benefits.split("\n").map((benefit) => benefit.trim()).filter(Boolean).map((benefit) => <li key={benefit}>{benefit}</li>)}</ul> : null}
            <button type="button" disabled>Book your Spot</button>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function formatNaira(priceKobo: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(priceKobo / 100);
}

function formatWindow(start: string, end: string) {
  if (!start && !end) return "No dates set";
  const date = (value: string) => value ? new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "2-digit" }) : "Open";
  return `${date(start)} – ${date(end)}`;
}

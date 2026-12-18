"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminEvent } from "@/server/services/admin-events";
import { saveEventAction } from "@/app/(admin)/admin/events/actions";

type EventFilter = "ALL" | "PUBLISHED" | "DRAFT";

export function EventManager({ events, selected, creating }: { events: AdminEvent[]; selected?: AdminEvent; creating: boolean }) {
  const [filter, setFilter] = useState<EventFilter>("ALL");
  const [search, setSearch] = useState("");
  const records = useMemo(() => events.filter((event) => {
    const matchesStatus = filter === "ALL" || event.status.toUpperCase() === filter;
    return matchesStatus && `${event.name} ${event.venue}`.toLowerCase().includes(search.toLowerCase());
  }), [events, filter, search]);
  return (
    <div className="event-records-editor">
      <section className="event-records">
        <div className="event-filter-row" aria-label="Event status filters">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((value) => <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>{value}</button>)}
          <label><span className="sr-only">Search events</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search and filter records" /></label>
        </div>
        <div className="event-table-card">
          <div className="event-table-title"><h2>{filter === "ALL" ? "All records" : `${filter[0]}${filter.slice(1).toLowerCase()} records`}</h2><span>Search · Filter · Sort</span></div>
          <div className="event-table-scroll"><table>
            <thead><tr><th>Event</th><th>Year</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {records.map((event) => (
                <tr key={event.id} className={selected?.id === event.id ? "event-row-selected" : ""}>
                  <td><Link href={`/admin/events?event=${event.id}`}>{event.name}<small>{event.venue}</small></Link></td>
                  <td>{event.date.slice(0, 4)}</td>
                  <td>{formatEventDate(event.date)}</td>
                  <td><span className={`event-status ${event.status}`}>{event.status}</span></td>
                  <td><Link className="event-edit-link" href={`/admin/events?event=${event.id}`}>Edit</Link></td>
                </tr>
              ))}
              {!records.length ? <tr><td className="event-no-records" colSpan={5}>No events match this filter.</td></tr> : null}
            </tbody>
          </table></div>
          <p className="event-record-count">{String(records.length).padStart(2, "0")} records shown</p>
        </div>
      </section>
      <EventEditor key={creating ? "new" : selected?.id ?? "new"} event={creating ? undefined : selected} />
    </div>
  );
}

function EventEditor({ event }: { event?: AdminEvent }) {
  const [name, setName] = useState(event?.name ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(event?.slug));
  const [preview, setPreview] = useState(false);
  const [previewValues, setPreviewValues] = useState({ name: "", date: "", venue: "", description: "" });

  function previewForm(form: HTMLFormElement | null) {
    if (!form) return;
    const values = new FormData(form);
    setPreviewValues({ name: String(values.get("name") ?? ""), date: String(values.get("date") ?? ""), venue: String(values.get("venue") ?? ""), description: String(values.get("description") ?? "") });
    setPreview(true);
  }

  return (
    <section className="event-editor" aria-labelledby="event-editor-title">
      <h2 id="event-editor-title">{event ? "Event details" : "New event"}</h2>
      <form action={saveEventAction}>
        <input type="hidden" name="id" value={event?.id ?? ""} />
        <input type="hidden" name="sortOrder" value={event?.sortOrder ?? 0} />
        <label>Name / title<input name="name" value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} maxLength={200} required placeholder="TEDxAwka" /></label>
        <label>Slug<input name="slug" value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} maxLength={200} required placeholder="tedxawka-2027" /><small>Used in the public URL and must be unique.</small></label>
        <label>Category / type<input value="TEDx event edition" readOnly aria-label="Category / type" /></label>
        <label>Event date<input name="date" type="date" defaultValue={event?.date ?? ""} required /></label>
        <label>Venue<input name="venue" defaultValue={event?.venue ?? ""} maxLength={200} required placeholder="Genesis Cinema, Awka" /></label>
        <label>Address<input name="address" defaultValue={event?.address ?? ""} maxLength={500} /></label>
        <div className="event-editor-grid">
          <label>Contact phone<input name="phone" type="tel" defaultValue={event?.phone ?? ""} maxLength={50} /></label>
          <label>Contact email<input name="email" type="email" defaultValue={event?.email ?? ""} /></label>
        </div>
        <label>Hero title<input name="heroTitle" defaultValue={event?.heroTitle ?? ""} maxLength={200} /></label>
        <label>Hero subtitle<input name="heroSubtitle" defaultValue={event?.heroSubtitle ?? ""} maxLength={500} /></label>
        <label>Description<textarea name="description" rows={4} defaultValue={event?.description ?? ""} maxLength={5000} /></label>
        <label>Social links <span className="event-label-note">one per line: platform=https://…</span><textarea name="socialLinks" rows={3} defaultValue={Object.entries(event?.socialLinks ?? {}).map(([key, value]) => `${key}=${value}`).join("\n")} /></label>
        <div className="event-editor-actions">
          <button type="submit" name="actionStatus" value="draft" className="event-button-secondary">Save draft</button>
          <button type="button" className="event-button-secondary" onClick={(e) => previewForm(e.currentTarget.form)}>Preview</button>
          <button type="submit" name="actionStatus" value="published" className="event-button-primary">Publish</button>
        </div>
      </form>
      {preview ? <div className="event-preview-backdrop" role="presentation" onClick={() => setPreview(false)}><section className="event-preview" role="dialog" aria-modal="true" aria-labelledby="event-preview-title" onClick={(e) => e.stopPropagation()}><button type="button" className="event-preview-close" onClick={() => setPreview(false)} aria-label="Close preview">×</button><p>PUBLIC EVENT PREVIEW</p><h2 id="event-preview-title">{previewValues.name || "Untitled event"}</h2><p>{previewValues.date ? formatEventDate(previewValues.date) : "Date to be confirmed"}</p><strong>{previewValues.venue}</strong>{previewValues.description ? <p>{previewValues.description}</p> : null}</section></div> : null}
    </section>
  );
}

function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

function formatEventDate(value: string) {
  if (!value) return "To be confirmed";
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

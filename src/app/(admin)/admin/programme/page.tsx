import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminProgramme } from "@/server/services/admin-programme";
import { saveProgrammeAction } from "./actions";

export default async function ProgrammeAdminPage({ searchParams }: { searchParams: Promise<{ session?: string; saved?: string; error?: string }> }) {
  const [data, query] = await Promise.all([getAdminProgramme(), searchParams]);
  const fields: CollectionField[] = [
    { name: "title", label: "Name / title", required: true, placeholder: "Session title" },
    { name: "sessionType", label: "Category / type", placeholder: "Talk, Opening, General" },
    { name: "eventId", label: "Event edition", type: "select", required: true, options: data.events.map((event) => ({ value: event.id, label: event.name })) },
    { name: "speakerId", label: "Speaker", type: "select", options: data.speakers.map((speaker) => ({ value: speaker.id, label: speaker.name })) },
    { name: "startsAt", label: "Starts at", type: "datetime-local", required: true },
    { name: "endsAt", label: "Ends at", type: "datetime-local" },
    { name: "location", label: "Location" },
    { name: "description", label: "Session description", type: "textarea", rows: 4 },
  ];
  const records: CollectionRecord[] = data.sessions.map((session) => ({ id: session.id, status: session.status, values: { title: session.title, sessionType: session.sessionType, eventId: session.eventId, speakerId: session.speakerId, startsAt: session.startsAt, endsAt: session.endsAt, location: session.location, description: session.description, sortOrder: String(session.sortOrder) }, cells: [formatTime(session.startsAt), session.title, session.speakerName || "—", session.sessionType] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / PROGRAMME" title="Programme" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Session {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Programme" description="Build the event-day running order and assign speakers to sessions." createLabel="Add session" secondaryActionLabel="Export PDF" columns={["Time", "Session", "Speaker", "Type"]} fields={fields} records={records} selectedId={query.session} action={saveProgrammeAction} emptyLabel="No programme sessions yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

function formatTime(value: string): string { return new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(value)); }

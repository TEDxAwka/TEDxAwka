import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminSpeakers } from "@/server/services/admin-speakers";
import { saveSpeakerAction } from "./actions";

const fields: CollectionField[] = [
  { name: "name", label: "Name / title", required: true },
  { name: "slug", label: "Profile slug", required: true, placeholder: "speaker-name" },
  { name: "title", label: "Role / profession" },
  { name: "talkTitle", label: "Talk title" },
  { name: "photoUrl", label: "Photo URL", type: "url" },
  { name: "bio", label: "Biography", type: "textarea", rows: 5 },
];

export default async function SpeakersAdminPage({ searchParams }: { searchParams: Promise<{ speaker?: string; saved?: string; error?: string }> }) {
  const [speakers, query] = await Promise.all([getAdminSpeakers(), searchParams]);
  const records: CollectionRecord[] = speakers.map((speaker) => ({ id: speaker.id, status: speaker.status, values: { name: speaker.name, slug: speaker.slug, title: speaker.title, talkTitle: speaker.talkTitle, photoUrl: speaker.photoUrl, bio: speaker.bio, sortOrder: String(speaker.sortOrder) }, cells: [speaker.name, speaker.talkTitle || speaker.title || "—", speaker.eventYear] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / SPEAKERS" title="Speakers" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Speaker {query.saved === "published" ? "published" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Speakers" description="Manage speaker profiles, biographies, photographs and talk details." createLabel="Add speaker" columns={["Speaker", "Talk title", "Edition"]} fields={fields} records={records} selectedId={query.speaker} action={saveSpeakerAction} emptyLabel="No speaker profiles yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

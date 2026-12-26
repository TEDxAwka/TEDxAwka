import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminSpeakers } from "@/server/services/admin-speakers";
import { getAdminMedia } from "@/server/services/admin-media";
import { saveSpeakerAction } from "./actions";

const baseFields: CollectionField[] = [
  { name: "name", label: "Name / title", required: true },
  { name: "slug", label: "Profile slug (generated from name if blank)", placeholder: "speaker-name" },
  { name: "title", label: "Role / profession" },
  { name: "talkTitle", label: "Talk title" },
  { name: "photoUrl", label: "Photo URL or Media Library asset", type: "url" },
  { name: "bio", label: "Biography", type: "textarea", rows: 5 },
];

export default async function SpeakersAdminPage({ searchParams }: { searchParams: Promise<{ speaker?: string; saved?: string; error?: string }> }) {
  const [speakers, media, query] = await Promise.all([getAdminSpeakers(), getAdminMedia(), searchParams]);
  const mediaOptions = media.filter((item) => item.status === "published" && item.mimeType.startsWith("image/")).map((item) => ({ value: item.url, label: item.filename }));
  const fields = baseFields.map((field) => field.name === "photoUrl" ? { ...field, mediaOptions } : field);
  const records: CollectionRecord[] = speakers.map((speaker) => ({ id: speaker.id, status: speaker.status, values: { name: speaker.name, slug: speaker.slug, title: speaker.title, talkTitle: speaker.talkTitle, photoUrl: speaker.photoUrl, bio: speaker.bio, sortOrder: String(speaker.sortOrder) }, cells: [speaker.name, speaker.talkTitle || speaker.title || "—", speaker.eventYear] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / SPEAKERS" title="Speakers" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Speaker {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Speakers" description="Manage speaker profiles, biographies, photographs and talk details." createLabel="Add speaker" columns={["Speaker", "Talk title", "Edition"]} fields={fields} records={records} selectedId={query.speaker} action={saveSpeakerAction} emptyLabel="No speaker profiles yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

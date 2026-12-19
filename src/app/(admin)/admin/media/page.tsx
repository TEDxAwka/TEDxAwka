import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { MediaUploadControl } from "@/components/admin/media-upload-control";
import { getAdminMedia, getMediaEventOptions } from "@/server/services/admin-media";
import { saveMediaAction } from "./actions";
import { getAdminIntegrationStatus } from "@/server/services/admin-integrations";

export default async function MediaAdminPage({ searchParams }: { searchParams: Promise<{ asset?: string; saved?: string; error?: string }> }) {
  const [media, events, query, integrations] = await Promise.all([getAdminMedia(), getMediaEventOptions(), searchParams, getAdminIntegrationStatus()]);
  const storage = integrations.storage;
  const fields: CollectionField[] = [
    { name: "filename", label: "Asset filename", required: true },
    { name: "altText", label: "Alt text", placeholder: "Describe this image" },
    { name: "eventId", label: "Event edition", type: "select", options: events.map((event) => ({ value: event.id, label: event.name })) },
  ];
  const records: CollectionRecord[] = media.map((item) => ({ id: item.id, status: item.status, values: { filename: item.filename, altText: item.altText, eventId: item.eventId, url: item.url, sortOrder: String(item.sortOrder) }, cells: [item.filename, item.mimeType.startsWith("image/") ? "Image" : item.mimeType, item.eventYear, item.uploader] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / MEDIA" title="Media Library" /><div className="collection-page-content">
    <p className={`collection-notice media-storage-status ${storage.configured ? "is-ready" : "is-missing"}`} role="status"><strong>Media storage: {storage.configured ? "credentials configured" : "setup required"}.</strong> {storage.detail}</p>
    {query.saved ? <p className="collection-notice" role="status">{query.saved === "archived" ? "Media asset archived." : query.asset ? `Media details ${query.saved === "published" ? "published" : "saved as draft"}.` : "Media uploaded."}</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Media Library" description="Manage approved speaker portraits, event photography and brand assets." createLabel="Upload media" columns={["Asset", "Type", "Edition", "Uploaded by"]} fields={fields} records={records} selectedId={query.asset} action={saveMediaAction} createAction={<MediaUploadControl events={events} />} emptyLabel="No media uploaded yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

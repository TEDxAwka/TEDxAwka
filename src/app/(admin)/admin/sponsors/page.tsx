import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminSponsors } from "@/server/services/admin-sponsors";
import { saveSponsorAction } from "./actions";

export default async function SponsorsAdminPage({ searchParams }: { searchParams: Promise<{ sponsor?: string; saved?: string; error?: string }> }) {
  const [data, query] = await Promise.all([getAdminSponsors(), searchParams]);
  const fields: CollectionField[] = [
    { name: "name", label: "Organisation name", required: true },
    { name: "tier", label: "Sponsor tier", required: true, placeholder: "Title partner, Supporting, Community" },
    { name: "eventId", label: "Event edition", type: "select", options: data.events.map((event) => ({ value: event.id, label: event.name })) },
    { name: "logoMediaId", label: "Logo asset", type: "select", options: data.media.map((media) => ({ value: media.id, label: media.filename })) },
    { name: "websiteUrl", label: "Website URL", type: "url" },
    { name: "description", label: "Sponsor description", type: "textarea", rows: 4 },
  ];
  const records: CollectionRecord[] = data.sponsors.map((sponsor) => ({ id: sponsor.id, status: sponsor.status, values: { name: sponsor.name, tier: sponsor.tier, eventId: sponsor.eventId, logoMediaId: sponsor.logoMediaId, websiteUrl: sponsor.websiteUrl, description: sponsor.description, sortOrder: String(sponsor.sortOrder) }, cells: [sponsor.name, sponsor.tier || "—", sponsor.logoName, sponsor.eventYear] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / SPONSORS" title="Sponsors" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Sponsor {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Sponsors" description="Manage sponsor profiles, tiers, logos and event visibility." createLabel="Add sponsor" columns={["Organisation", "Tier", "Logo", "Edition"]} fields={fields} records={records} selectedId={query.sponsor} action={saveSponsorAction} emptyLabel="No sponsor records yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

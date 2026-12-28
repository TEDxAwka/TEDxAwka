import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminTeam } from "@/server/services/admin-team";
import { getAdminMedia } from "@/server/services/admin-media";
import { saveTeamMemberAction } from "./actions";

export default async function TeamAdminPage({ searchParams }: { searchParams: Promise<{ member?: string; saved?: string; error?: string }> }) {
  const [members, media, query] = await Promise.all([getAdminTeam(), getAdminMedia(), searchParams]);
  const fields: CollectionField[] = [
    { name: "name", label: "Name", required: true },
    { name: "roleTitle", label: "Role / title", required: true },
    { name: "groupName", label: "Team group", placeholder: "Planning Team & Team Leads" },
    { name: "photoUrl", label: "Photo URL or Media Library asset", type: "url", mediaOptions: media.filter((item) => item.status === "published" && item.mimeType.startsWith("image/")).map((item) => ({ value: item.url, label: item.filename })) },
    { name: "linkedinUrl", label: "LinkedIn URL", type: "url" },
    { name: "bio", label: "Biography", type: "textarea", rows: 5 },
  ];
  const records: CollectionRecord[] = members.map((member) => ({ id: member.id, status: member.status, values: { name: member.name, roleTitle: member.roleTitle, groupName: member.groupName, linkedinUrl: member.linkedinUrl, photoUrl: member.photoUrl, bio: member.bio, sortOrder: String(member.sortOrder) }, cells: [member.name, member.roleTitle] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / TEAM" title="Team" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Team member {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="Team" description="Manage the people behind TEDxAwka and their public profiles." createLabel="Add team member" columns={["Name", "Role / title"]} fields={fields} records={records} selectedId={query.member} action={saveTeamMemberAction} emptyLabel="No team members yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

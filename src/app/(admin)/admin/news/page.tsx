import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminPosts } from "@/server/services/admin-posts";
import { savePostAction } from "./actions";

const fields: CollectionField[] = [
  { name: "title", label: "Name / title", required: true },
  { name: "slug", label: "Article slug", required: true, placeholder: "article-title" },
  { name: "category", label: "Category / type", required: true },
  { name: "excerpt", label: "Short summary", type: "textarea", rows: 3 },
  { name: "coverImageUrl", label: "Cover image URL", type: "url" },
  { name: "bodyJson", label: "Article content", type: "richtext" },
];

export default async function NewsAdminPage({ searchParams }: { searchParams: Promise<{ post?: string; saved?: string; error?: string }> }) {
  const [posts, query] = await Promise.all([getAdminPosts(), searchParams]);
  const records: CollectionRecord[] = posts.map((post) => ({ id: post.id, status: post.status, values: { title: post.title, slug: post.slug, category: post.category, excerpt: post.excerpt, coverImageUrl: post.coverImageUrl, bodyJson: post.bodyJson, sortOrder: String(post.sortOrder) }, cells: [post.title, post.category, post.author, post.updatedAt] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / NEWS" title="News & Updates" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Article {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="News & Updates" description="Create, edit, preview and publish stories for the public website." createLabel="Write article" columns={["Article", "Category", "Author", "Updated"]} fields={fields} records={records} selectedId={query.post} action={savePostAction} serverPreview emptyLabel="No articles yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

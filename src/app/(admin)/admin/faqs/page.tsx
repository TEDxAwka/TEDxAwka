import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { CollectionManager, type CollectionField, type CollectionRecord } from "@/components/admin/collection-manager";
import { getAdminFaqs } from "@/server/services/admin-faqs";
import { saveFaqAction } from "./actions";

export default async function FaqsAdminPage({ searchParams }: { searchParams: Promise<{ faq?: string; saved?: string; error?: string }> }) {
  const [faqs, query] = await Promise.all([getAdminFaqs(), searchParams]);
  const fields: CollectionField[] = [
    { name: "question", label: "Question", required: true },
    { name: "answer", label: "Answer", type: "textarea", rows: 6, required: true },
  ];
  const records: CollectionRecord[] = faqs.map((faq) => ({ id: faq.id, status: faq.status, values: { question: faq.question, answer: faq.answer, sortOrder: String(faq.sortOrder) }, cells: [faq.question, faq.answer.slice(0, 100)] }));
  return <main className="collection-page"><AdminPageHeading breadcrumb="CONTENT / FAQS" title="FAQs" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">FAQ {query.saved === "published" ? "published" : query.saved === "archived" ? "deleted and archived" : "saved as draft"}.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <CollectionManager title="FAQs" description="Answer common questions for people visiting the TEDxAwka website." createLabel="Add question" columns={["Question", "Answer"]} fields={fields} records={records} selectedId={query.faq} action={saveFaqAction} emptyLabel="No FAQs yet." />
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

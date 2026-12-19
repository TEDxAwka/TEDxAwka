import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { getAdminInbox } from "@/server/services/admin-inbox";
import { updateMessageAction, updateSubscriberAction } from "./actions";

type Props = { searchParams: Promise<{ tab?: string; saved?: string; error?: string }> };

export default async function InboxAdminPage({ searchParams }: Props) {
  const [data, query] = await Promise.all([getAdminInbox(), searchParams]);
  const tab = query.tab === "subscribers" ? "subscribers" : "messages";
  const activeSubscribers = data.subscribers.filter((subscriber) => subscriber.subscribed);
  return <main className="collection-page"><AdminPageHeading breadcrumb="COMMUNICATION / INBOX" title="Inbox" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Inbox record updated.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <section className="collection-banner"><div><p>TEDxAWKA / COMMUNICATION</p><h2>Inbox</h2><span>Review contact messages and manage newsletter subscribers.</span></div><span className="inbox-counts">{data.messages.filter((message) => message.status === "new").length} new messages · {activeSubscribers.length} active subscribers</span></section>
    <nav className="inbox-tabs" aria-label="Inbox sections"><Link href="/admin/inbox?tab=messages" aria-current={tab === "messages" ? "page" : undefined}>Contact messages</Link><Link href="/admin/inbox?tab=subscribers" aria-current={tab === "subscribers" ? "page" : undefined}>Newsletter subscribers</Link></nav>
    {tab === "messages" ? <section className="inbox-list-card"><div className="inbox-list-heading"><div><h2>Contact messages</h2><p>Newest messages appear first. Message details stay private in the admin inbox.</p></div><span>{data.messages.length} messages</span></div>
      {data.messages.length ? <div className="inbox-table-scroll"><table className="inbox-table"><thead><tr><th>From</th><th>Subject</th><th>Message</th><th>Received</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.messages.map((message) => <tr key={message.id}><td><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></td><td>{message.subject || "—"}</td><td className="inbox-message-preview">{message.message}</td><td>{message.createdAt}</td><td><span className={`inbox-status ${message.status}`}>{message.status}</span></td><td><form action={updateMessageAction}><input type="hidden" name="id" value={message.id} /><button name="status" value={message.status === "archived" ? "read" : message.status === "new" ? "read" : "new"}>{message.status === "archived" ? "Restore" : message.status === "new" ? "Mark read" : "Mark new"}</button>{message.status !== "archived" ? <button className="inbox-danger" name="status" value="archived">Archive</button> : null}</form></td></tr>)}</tbody></table></div> : <p className="inbox-empty">No contact messages yet.</p>}
    </section> : <section className="inbox-list-card"><div className="inbox-list-heading"><div><h2>Newsletter subscribers</h2><p>Only active subscribers are included in the CSV export.</p></div><a className="inbox-export" href="/api/admin/inbox/subscribers/export">Export CSV</a></div>
      {data.subscribers.length ? <div className="inbox-table-scroll"><table className="inbox-table"><thead><tr><th>Email</th><th>Subscribed</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.subscribers.map((subscriber) => <tr key={subscriber.id}><td><a href={`mailto:${subscriber.email}`}>{subscriber.email}</a></td><td>{subscriber.createdAt}</td><td><span className={`inbox-status ${subscriber.subscribed ? "published" : "archived"}`}>{subscriber.subscribed ? "Subscribed" : "Unsubscribed"}</span></td><td><form action={updateSubscriberAction}><input type="hidden" name="id" value={subscriber.id} /><button name="subscriberAction" value={subscriber.subscribed ? "unsubscribe" : "restore"}>{subscriber.subscribed ? "Unsubscribe" : "Restore"}</button></form></td></tr>)}</tbody></table></div> : <p className="inbox-empty">No newsletter subscribers yet.</p>}
    </section>}
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}

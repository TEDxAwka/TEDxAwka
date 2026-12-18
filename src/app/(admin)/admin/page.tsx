import Link from "next/link";
import { requireRole } from "@/server/auth/require-role";
import { getAdminDashboardData } from "@/server/services/admin-dashboard";
import "./dashboard.css";

export default async function AdminPage() {
  const [user, data] = await Promise.all([requireRole("admin", "editor"), getAdminDashboardData()]);
  const greeting = greetingForCurrentTime();
  const greetingName = user.name?.toLowerCase().includes("administrator") ? "Admin" : user.name?.split(/\s+/)[0] || "Admin";
  const metrics = [
    { label: "Total speakers", value: data.metrics.speakers, note: "speaker profiles", href: "/admin/speakers" },
    { label: "Programme sessions", value: data.metrics.sessions, note: "scheduled sessions", href: "/admin/programme" },
    { label: "Published updates", value: data.metrics.publishedUpdates, note: "news articles", href: "/admin/news" },
    { label: "Ticket link clicks", value: data.metrics.ticketClicks, note: "external registrations", href: "/admin/tickets" },
  ];
  const quickActions = [
    { title: "Add a speaker", description: "Open management workspace", icon: "+", href: "/admin/speakers" },
    { title: "Build programme", description: "Open management workspace", icon: "▤", href: "/admin/programme" },
    { title: "Publish an update", description: "Open management workspace", icon: "↗", href: "/admin/news" },
    { title: "Manage tickets", description: "Open management workspace", icon: "▱", href: "/admin/tickets" },
  ];

  return (
    <main className="dashboard-page">
      <header className="dashboard-heading">
        <div><h1>{greeting}, {greetingName}</h1><p>Here’s what’s happening with your TEDxAwka event.</p></div>
        <div className="dashboard-controls"><label><span aria-hidden="true">⌕</span><input type="search" placeholder="Search" aria-label="Search admin" /></label><button type="button" aria-label="Notifications">♧</button><div className="dashboard-user"><strong>{user.name ?? "Admin User"}</strong><span>{user.role}</span></div></div>
      </header>
      <div className="dashboard-content">
        <section className="dashboard-event-card" aria-label="Upcoming event">
          <div className="dashboard-event-copy">
            {data.upcomingEvent ? <>
              <span className="dashboard-edition">{new Date(data.upcomingEvent.date).getUTCFullYear()} EDITION</span>
              <p className="dashboard-event-kicker">{data.upcomingEvent.status === "published" ? "UPCOMING EVENT" : "EVENT DRAFT"}</p>
              <h2>{data.upcomingEvent.heroTitle || "Event theme to be set"}</h2>
              <p className="dashboard-event-meta">{data.upcomingEvent.name} · {data.upcomingEvent.address || data.upcomingEvent.venue}</p>
              <div className="dashboard-event-actions">
                <span className="dashboard-event-status">{data.upcomingEvent.status}</span>
                <span className={data.upcomingEvent.registrationOpen ? "registration-open" : "registration-closed"}>{data.upcomingEvent.registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}</span>
              </div>
            </> : <>
              <span className="dashboard-edition">TEDxAWKA</span><p className="dashboard-event-kicker">UPCOMING EVENT</p><h2>No event has been created</h2><p className="dashboard-event-meta">Add an event edition to start managing your TEDxAwka site.</p><Link className="dashboard-event-cta" href="/admin/events?new=1">Create event</Link>
            </>}
          </div>
          <span className="dashboard-watermark" aria-hidden="true">TEDx</span>
        </section>

        <section className="dashboard-metrics" aria-label="Content overview">
          {metrics.map((metric) => <Link className="dashboard-metric" href={metric.href} key={metric.label}>
            <span>{metric.label}</span><strong>{metric.value.toLocaleString("en-NG", { minimumIntegerDigits: 2 })}</strong><small><i aria-hidden="true">↗</i>{metric.note}</small>
          </Link>)}
        </section>

        <div className="dashboard-lower-grid">
          <section className="dashboard-quick-panel">
            <div className="dashboard-panel-heading"><div><h2>Quick actions</h2><p>Common tasks for managing the event</p></div><Link href="/admin/events?new=1">Create event</Link></div>
            <div className="dashboard-quick-grid">
              {quickActions.map((action) => <Link href={action.href} className="dashboard-quick-card" key={action.title}>
                <span className="dashboard-quick-icon" aria-hidden="true">{action.icon}</span><span className="dashboard-quick-arrow" aria-hidden="true">↗</span><strong>{action.title}</strong><small>{action.description}</small>
              </Link>)}
            </div>
          </section>
          <section className="dashboard-activity-panel">
            <h2>Recent activity</h2>
            {data.recentActivity.length ? <ol>{data.recentActivity.map((activity) => <li key={activity.id}>
              <span className="dashboard-activity-dot" aria-hidden="true"/><div><strong>{activity.title}</strong><span>{activity.actor} · {activity.timeAgo}</span></div>
            </li>)}</ol> : <p className="dashboard-no-activity">There’s no recent admin activity yet. Changes to events and tickets will appear here.</p>}
          </section>
        </div>
      </div>
    </main>
  );
}

function greetingForCurrentTime(): string {
  const hour = Number(new Intl.DateTimeFormat("en-NG", { hour: "2-digit", hourCycle: "h23", timeZone: "Africa/Lagos" }).format(new Date()));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

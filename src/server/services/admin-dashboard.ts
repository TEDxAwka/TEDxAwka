import "server-only";
import { connectToDatabase } from "@/server/db/connection";
import { AuditLogModel } from "@/server/db/models/audit-log";
import { EventModel } from "@/server/db/models/event";
import { PostModel } from "@/server/db/models/post";
import { SessionModel } from "@/server/db/models/session";
import { SpeakerModel } from "@/server/db/models/speaker";
import { TicketClickModel } from "@/server/db/models/ticket-click";
import { TicketTypeModel } from "@/server/db/models/ticket-type";
import { UserModel } from "@/server/db/models/user";

export type AdminDashboardData = {
  metrics: { speakers: number; sessions: number; publishedUpdates: number; ticketClicks: number };
  upcomingEvent: { id: string; name: string; date: string; venue: string; address: string; heroTitle: string; status: string; registrationOpen: boolean } | null;
  recentActivity: Array<{ id: string; title: string; actor: string; createdAt: string; timeAgo: string }>;
};

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  await connectToDatabase();
  const [speakers, sessions, publishedUpdates, ticketClicks, upcomingEvent, logs] = await Promise.all([
    SpeakerModel.countDocuments({ status: { $ne: "archived" } }),
    SessionModel.countDocuments({ status: { $ne: "archived" } }),
    PostModel.countDocuments({ status: "published" }),
    TicketClickModel.countDocuments(),
    EventModel.findOne({ status: { $ne: "archived" } }).sort({ date: 1 }).lean(),
    AuditLogModel.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const actorIds = [...new Set(logs.flatMap((log) => log.actorId ? [log.actorId.toString()] : []))];
  const users = actorIds.length ? await UserModel.find({ _id: { $in: actorIds } }).select({ name: 1 }).lean() : [];
  const actorNames = new Map(users.map((user) => [user._id.toString(), user.name]));
  const now = new Date();
  const tickets = upcomingEvent
    ? await TicketTypeModel.find({ eventId: upcomingEvent._id, status: "published" }).select({ checkoutUrl: 1, salesStartAt: 1, salesEndAt: 1 }).lean()
    : [];
  const registrationOpen = Boolean(upcomingEvent && upcomingEvent.status === "published" && tickets.some((ticket) => {
    const hasSecureCheckout = isSecureUrl(ticket.checkoutUrl);
    const salesStarted = !ticket.salesStartAt || ticket.salesStartAt <= now;
    const salesNotEnded = !ticket.salesEndAt || ticket.salesEndAt >= now;
    return hasSecureCheckout && salesStarted && salesNotEnded;
  }));

  return {
    metrics: { speakers, sessions, publishedUpdates, ticketClicks },
    upcomingEvent: upcomingEvent ? {
      id: upcomingEvent._id.toString(),
      name: upcomingEvent.name,
      date: upcomingEvent.date.toISOString(),
      venue: upcomingEvent.venue,
      address: upcomingEvent.address ?? "",
      heroTitle: upcomingEvent.heroTitle ?? "",
      status: upcomingEvent.status,
      registrationOpen,
    } : null,
    recentActivity: logs.map((log) => ({
      id: log._id.toString(),
      title: activityTitle(log.action, log.entityType),
      actor: log.actorId ? actorNames.get(log.actorId.toString()) ?? "Admin" : "System",
      createdAt: log.createdAt.toISOString(),
      timeAgo: relativeTime(log.createdAt, now),
    })),
  };
}

function isSecureUrl(value?: string): boolean {
  if (!value) return false;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

function activityTitle(action: string, entityType: string): string {
  const overrides: Record<string, string> = {
    "ticket.saved_draft": "Ticket details saved as draft",
    "ticket.created_draft": "New ticket type created",
    "ticket.updated_and_published": "Ticket type published",
    "ticket.created_and_published": "Ticket type published",
    "event.saved_draft": "Event details saved as draft",
    "event.created_draft": "New event created",
    "event.updated_and_published": "Event published",
    "event.created_and_published": "Event published",
  };
  if (overrides[action]) return overrides[action];
  const label = entityType.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  if (action.includes("published")) return `${capitalize(label)} published`;
  if (action.includes("created")) return `New ${label} added`;
  if (action.includes("updated")) return `${capitalize(label)} updated`;
  return `${capitalize(label || "Content")} changed`;
}

function capitalize(value: string): string { return value ? value[0].toUpperCase() + value.slice(1) : value; }

function relativeTime(value: Date, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - value.getTime()) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(value);
}

import type { PublicHomeData } from "@/server/services/public-content";

export type PublicEvent = PublicHomeData["event"];
export type PublicSpeaker = PublicHomeData["speakers"][number];
export type PublicSession = PublicHomeData["sessions"][number];
export type PublicTicket = PublicHomeData["tickets"][number];
export type PublicSponsor = PublicHomeData["sponsors"][number];
export type PublicFaq = PublicHomeData["faqs"][number];
export type PublicTeamMember = PublicHomeData["team"][number];

export function formatNaira(priceKobo: number): string {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(priceKobo / 100);
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" });
}

export function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });
}

export function safeExternalUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

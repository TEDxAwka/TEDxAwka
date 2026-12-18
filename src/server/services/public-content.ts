import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { connectToDatabase } from "@/server/db/connection";
import { EventModel } from "@/server/db/models/event";
import { FaqModel } from "@/server/db/models/faq";
import { SessionModel } from "@/server/db/models/session";
import { SettingModel } from "@/server/db/models/setting";
import { SpeakerModel } from "@/server/db/models/speaker";
import { SponsorModel } from "@/server/db/models/sponsor";
import { TicketTypeModel } from "@/server/db/models/ticket-type";

const socialLinksSchema = z.record(z.string(), z.string());
const siteSettingsSchema = z
  .object({
    footerCopy: z.string().optional(),
    socialLinks: socialLinksSchema.optional(),
  })
  .passthrough();

export type PublicHomeData = {
  event: {
    id: string;
    name: string;
    date: string;
    venue: string;
    address?: string;
    phone?: string;
    email?: string;
    socialLinks: Record<string, string>;
    heroTitle?: string;
    heroSubtitle?: string;
    description?: string;
  } | null;
  speakers: Array<{
    id: string;
    name: string;
    title?: string;
    bio?: string;
    photoUrl?: string;
  }>;
  sessions: Array<{
    id: string;
    title: string;
    description?: string;
    startsAt: string;
    endsAt?: string;
    speakerName?: string;
  }>;
  tickets: Array<{
    id: string;
    name: string;
    description?: string;
    benefits: string[];
    priceKobo: number;
    isOpen: boolean;
    hasCheckoutUrl: boolean;
  }>;
  sponsors: Array<{
    id: string;
    name: string;
    tier?: string;
    websiteUrl?: string;
  }>;
  faqs: Array<{ id: string; question: string; answer: string }>;
  footerCopy?: string;
  footerSocialLinks: Record<string, string>;
};

export const getPublicHomeData = unstable_cache(
  async (): Promise<PublicHomeData> => {
    await connectToDatabase();
    const eventDocument = await EventModel.findOne({ status: "published" })
      .sort({ sortOrder: 1, date: 1 })
      .lean();
    const [speakerDocuments, faqDocuments, settingDocument] = await Promise.all(
      [
        SpeakerModel.find({ status: "published" })
          .sort({ sortOrder: 1, name: 1 })
          .lean(),
        FaqModel.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
        SettingModel.findOne({ key: "site-content" }).lean(),
      ],
    );

    if (!eventDocument) {
      const settings = siteSettingsSchema.safeParse(settingDocument?.value);
      return {
        event: null,
        speakers: [],
        sessions: [],
        tickets: [],
        sponsors: [],
        faqs: faqDocuments.map((faq) => ({
          id: faq._id.toString(),
          question: faq.question,
          answer: faq.answer,
        })),
        footerCopy: settings.success ? settings.data.footerCopy : undefined,
        footerSocialLinks: settings.success
          ? (settings.data.socialLinks ?? {})
          : {},
      };
    }

    const eventId = eventDocument._id;
    const [sessionDocuments, ticketDocuments, sponsorDocuments] =
      await Promise.all([
        SessionModel.find({ eventId, status: "published" })
          .sort({ sortOrder: 1, startsAt: 1 })
          .lean(),
        TicketTypeModel.find({ eventId, status: "published" })
          .sort({ sortOrder: 1 })
          .lean(),
        SponsorModel.find({ status: "published" })
          .sort({ sortOrder: 1, name: 1 })
          .lean(),
      ]);

    const speakerDtos = speakerDocuments.map((speaker) => ({
      id: speaker._id.toString(),
      name: speaker.name,
      title: speaker.title,
      bio: speaker.bio,
      photoUrl: speaker.photoUrl,
    }));
    const speakerNames = new Map(
      speakerDtos.map((speaker) => [speaker.id, speaker.name]),
    );
    const now = Date.now();
    const settings = siteSettingsSchema.safeParse(settingDocument?.value);

    return {
      event: {
        id: eventId.toString(),
        name: eventDocument.name,
        date: eventDocument.date.toISOString(),
        venue: eventDocument.venue,
        address: eventDocument.address,
        phone: eventDocument.phone,
        email: eventDocument.email,
        socialLinks: eventDocument.socialLinks,
        heroTitle: eventDocument.heroTitle,
        heroSubtitle: eventDocument.heroSubtitle,
        description: eventDocument.description,
      },
      speakers: speakerDtos,
      sessions: sessionDocuments.map((session) => ({
        id: session._id.toString(),
        title: session.title,
        description: session.description,
        startsAt: session.startsAt.toISOString(),
        endsAt: session.endsAt?.toISOString(),
        speakerName: session.speakerId
          ? speakerNames.get(session.speakerId.toString())
          : undefined,
      })),
      tickets: ticketDocuments.map((ticket) => ({
        id: ticket._id.toString(),
        name: ticket.name,
        description: ticket.description,
        benefits: ticket.benefits,
        priceKobo: ticket.priceKobo,
        isOpen:
          (!ticket.salesStartAt || ticket.salesStartAt.getTime() <= now) &&
          (!ticket.salesEndAt || ticket.salesEndAt.getTime() >= now),
        hasCheckoutUrl: isSecureCheckoutUrl(ticket.checkoutUrl),
      })),
      sponsors: sponsorDocuments.map((sponsor) => ({
        id: sponsor._id.toString(),
        name: sponsor.name,
        tier: sponsor.tier,
        websiteUrl: sponsor.websiteUrl,
      })),
      faqs: faqDocuments.map((faq) => ({
        id: faq._id.toString(),
        question: faq.question,
        answer: faq.answer,
      })),
      footerCopy: settings.success ? settings.data.footerCopy : undefined,
      footerSocialLinks: settings.success
        ? (settings.data.socialLinks ?? {})
        : {},
    };
  },
  ["public-home-content"],
  {
    revalidate: 60,
    tags: [
      "public-event",
      "public-speakers",
      "public-programme",
      "public-tickets",
      "public-sponsors",
      "public-faqs",
      "public-settings",
    ],
  },
);

function isSecureCheckoutUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

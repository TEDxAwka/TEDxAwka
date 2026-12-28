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
import { MediaModel } from "@/server/db/models/media";
import { TicketTypeModel } from "@/server/db/models/ticket-type";
import { TeamMemberModel } from "@/server/db/models/team-member";
import { PostModel } from "@/server/db/models/post";

const socialLinksSchema = z.record(z.string(), z.string());
const siteSettingsSchema = z
  .object({
    footerCopy: z.string().optional(),
    socialLinks: socialLinksSchema.optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    tedxProgrammeDescription: z.string().optional(),
    footerLicenseStatement: z.string().optional(),
    aboutIntro: z.string().optional(),
    vision: z.string().optional(),
    mission: z.string().optional(),
    aboutStory: z.string().optional(),
    aboutVideoUrl: z.string().optional(),
    contactPhotoUrl: z.string().optional(),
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
    type?: string;
    description?: string;
    startsAt: string;
    endsAt?: string;
    location?: string;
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
    logoUrl?: string;
  }>;
  faqs: Array<{ id: string; question: string; answer: string }>;
  team: Array<{ id: string; name: string; roleTitle: string; groupName: string; linkedinUrl?: string; bio?: string; photoUrl?: string }>;
  posts: Array<{ id: string; title: string; slug: string; category?: string; excerpt?: string; coverImageUrl?: string; publishedAt: string; bodyHtml: string }>;
  footerCopy?: string;
  seoTitle?: string;
  seoDescription?: string;
  tedxProgrammeDescription?: string;
  footerLicenseStatement?: string;
  aboutIntro?: string;
  vision?: string;
  mission?: string;
  aboutStory?: string;
  aboutVideoUrl?: string;
  contactPhotoUrl?: string;
  footerSocialLinks: Record<string, string>;
};

const emptyPublicHomeData: PublicHomeData = {
  event: null,
  speakers: [],
  sessions: [],
  tickets: [],
  sponsors: [],
  faqs: [],
  team: [],
  posts: [],
  footerSocialLinks: {},
};

export const getPublicHomeData = unstable_cache(
  async (): Promise<PublicHomeData> => {
    try {
      await connectToDatabase();
    const eventDocument = await EventModel.findOne({ status: "published" })
      .sort({ sortOrder: 1, date: 1 })
      .lean();
    const relatedEventIds = eventDocument
      ? [eventDocument._id]
      : await EventModel.find({ status: { $ne: "archived" } }).distinct("_id");
    const [speakerDocuments, faqDocuments, teamDocuments, settingDocument, sponsorDocuments, mediaDocuments, postDocuments] = await Promise.all(
      [
        SpeakerModel.find({ status: "published" })
          .sort({ sortOrder: 1, name: 1 })
          .lean(),
        FaqModel.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
        TeamMemberModel.find({ status: "published" }).sort({ sortOrder: 1, name: 1 }).lean(),
        SettingModel.findOne({ key: "site-content" }).lean(),
        SponsorModel.find({
          status: "published",
          $or: [
            { eventId: { $exists: false } },
            { eventId: null },
            { eventId: { $in: relatedEventIds } },
          ],
        })
          .sort({ sortOrder: 1, name: 1 })
          .lean(),
        MediaModel.find({ status: "published" }).select({ storageKey: 1 }).lean(),
        PostModel.find({ status: "published" }).sort({ publishedAt: -1, sortOrder: 1 }).lean(),
      ],
    );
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
    const sessionDocuments = await SessionModel.find({
      status: "published",
      eventId: { $in: relatedEventIds },
    })
      .sort({ sortOrder: 1, startsAt: 1 })
      .lean();
    const ticketDocuments = await TicketTypeModel.find({
      status: "published",
      eventId: { $in: relatedEventIds },
    })
      .sort({ sortOrder: 1 })
      .lean();
    const now = Date.now();
    const settings = siteSettingsSchema.safeParse(settingDocument?.value);

    if (!eventDocument) {
      return {
        event: null,
        speakers: speakerDtos,
        sessions: sessionDocuments.map((session) => ({
          id: session._id.toString(),
          title: session.title,
          type: session.sessionType,
          description: session.description,
          startsAt: session.startsAt.toISOString(),
          endsAt: session.endsAt?.toISOString(),
          location: session.location,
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
          isOpen: false,
          hasCheckoutUrl: false,
        })),
        sponsors: sponsorDocuments.map((sponsor) => ({ id: sponsor._id.toString(), name: sponsor.name, tier: sponsor.tier, websiteUrl: sponsor.websiteUrl, logoUrl: sponsor.logoMediaId && mediaDocuments.some((media) => media._id.toString() === sponsor.logoMediaId?.toString()) ? "/api/media/" + sponsor.logoMediaId.toString() + "/file" : undefined })),
        faqs: faqDocuments.map((faq) => ({
          id: faq._id.toString(),
          question: faq.question,
          answer: faq.answer,
        })),
        team: teamDocuments.map((member) => ({ id: member._id.toString(), name: member.name, roleTitle: member.roleTitle, groupName: member.groupName ?? "Planning Team & Team Leads", linkedinUrl: member.linkedinUrl, bio: member.bio, photoUrl: member.photoUrl })),
        posts: postDocuments.map((post) => ({ id: post._id.toString(), title: post.title, slug: post.slug, category: post.category, excerpt: post.excerpt, coverImageUrl: post.coverImageUrl, publishedAt: postDate(post.publishedAt, post.createdAt), bodyHtml: post.bodyHtml })),
        footerCopy: settings.success ? settings.data.footerCopy : undefined,
        seoTitle: settings.success ? settings.data.seoTitle : undefined,
        seoDescription: settings.success ? settings.data.seoDescription : undefined,
        tedxProgrammeDescription: settings.success ? settings.data.tedxProgrammeDescription : undefined,
        footerLicenseStatement: settings.success ? settings.data.footerLicenseStatement : undefined,
        aboutIntro: settings.success ? settings.data.aboutIntro : undefined,
        vision: settings.success ? settings.data.vision : undefined,
        mission: settings.success ? settings.data.mission : undefined,
        aboutStory: settings.success ? settings.data.aboutStory : undefined,
        aboutVideoUrl: settings.success ? settings.data.aboutVideoUrl : undefined,
        contactPhotoUrl: settings.success ? settings.data.contactPhotoUrl : undefined,
        footerSocialLinks: settings.success
          ? (settings.data.socialLinks ?? {})
          : {},
      };
    }

    const eventId = eventDocument._id;
    const mediaIds = new Set(mediaDocuments.map((media) => media._id.toString()));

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
        type: session.sessionType,
        description: session.description,
        startsAt: session.startsAt.toISOString(),
        endsAt: session.endsAt?.toISOString(),
        location: session.location,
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
        logoUrl: sponsor.logoMediaId && mediaIds.has(sponsor.logoMediaId.toString()) ? "/api/media/" + sponsor.logoMediaId.toString() + "/file" : undefined,
      })),
      faqs: faqDocuments.map((faq) => ({
        id: faq._id.toString(),
        question: faq.question,
        answer: faq.answer,
      })),
      team: teamDocuments.map((member) => ({ id: member._id.toString(), name: member.name, roleTitle: member.roleTitle, groupName: member.groupName ?? "Planning Team & Team Leads", linkedinUrl: member.linkedinUrl, bio: member.bio, photoUrl: member.photoUrl })),
      posts: postDocuments.map((post) => ({ id: post._id.toString(), title: post.title, slug: post.slug, category: post.category, excerpt: post.excerpt, coverImageUrl: post.coverImageUrl, publishedAt: postDate(post.publishedAt, post.createdAt), bodyHtml: post.bodyHtml })),
      footerCopy: settings.success ? settings.data.footerCopy : undefined,
      seoTitle: settings.success ? settings.data.seoTitle : undefined,
      seoDescription: settings.success ? settings.data.seoDescription : undefined,
      tedxProgrammeDescription: settings.success ? settings.data.tedxProgrammeDescription : undefined,
      footerLicenseStatement: settings.success ? settings.data.footerLicenseStatement : undefined,
      aboutIntro: settings.success ? settings.data.aboutIntro : undefined,
      vision: settings.success ? settings.data.vision : undefined,
      mission: settings.success ? settings.data.mission : undefined,
      aboutStory: settings.success ? settings.data.aboutStory : undefined,
      aboutVideoUrl: settings.success ? settings.data.aboutVideoUrl : undefined,
      contactPhotoUrl: settings.success ? settings.data.contactPhotoUrl : undefined,
      footerSocialLinks: settings.success
        ? (settings.data.socialLinks ?? {})
        : {},
    };
    } catch (error) {
      console.error("Public content could not be loaded from MongoDB.", error);
      return emptyPublicHomeData;
    }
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
      "public-media",
      "public-team",
      "public-news",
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

function postDate(publishedAt?: Date, createdAt?: Date): string {
  return (publishedAt ?? createdAt ?? new Date(0)).toISOString();
}

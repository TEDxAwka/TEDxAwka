import "dotenv/config";
import mongoose from "mongoose";
import { z } from "zod";
import { Types } from "mongoose";
import { hashPassword } from "@/server/auth/password";
import { connectToDatabase } from "@/server/db/connection";
import { EventModel } from "@/server/db/models/event";
import { FaqModel } from "@/server/db/models/faq";
import { SettingModel } from "@/server/db/models/setting";
import { SessionModel } from "@/server/db/models/session";
import { SpeakerModel } from "@/server/db/models/speaker";
import { SponsorModel } from "@/server/db/models/sponsor";
import { TeamMemberModel } from "@/server/db/models/team-member";
import { TicketTypeModel } from "@/server/db/models/ticket-type";
import { UserModel } from "@/server/db/models/user";

async function seed(): Promise<void> {
  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = z.object({
    SEED_ADMIN_EMAIL: z.email(),
    SEED_ADMIN_PASSWORD: z.string().min(12),
  }).parse(process.env);
  await connectToDatabase();

  const passwordHash = await hashPassword(SEED_ADMIN_PASSWORD);
  await UserModel.updateOne(
    { email: SEED_ADMIN_EMAIL.toLowerCase() },
    {
      $setOnInsert: { name: "TEDxAwka Administrator", email: SEED_ADMIN_EMAIL.toLowerCase() },
      $set: { passwordHash, role: "admin", isActive: true },
    },
    { upsert: true },
  );

  const event = await EventModel.findOneAndUpdate(
    { slug: "tedxawka-2027" },
    { $setOnInsert: {
      name: "TEDxAwka", slug: "tedxawka-2027", date: new Date("2027-05-27T09:00:00+01:00"),
      venue: "Genesis Cinema, Awka", address: "Awka, Anambra State, Nigeria", socialLinks: {}, status: "draft", sortOrder: 0,
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).select({ _id: 1 }).lean();
  if (!event) throw new Error("Unable to seed the sample event.");

  const people = [
    { name: "Ada Okafor", slug: "ada-okafor", title: "Community Innovator" },
    { name: "Chuka Nwosu", slug: "chuka-nwosu", title: "Creative Entrepreneur" },
    { name: "Ngozi Eze", slug: "ngozi-eze", title: "Educator and Researcher" },
  ];
  const speakerIds: Types.ObjectId[] = [];
  for (const [index, person] of people.entries()) {
    const speaker = await SpeakerModel.findOneAndUpdate(
      { slug: person.slug },
      { $setOnInsert: { ...person, status: "draft", sortOrder: index } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).select({ _id: 1 }).lean();
    if (speaker) speakerIds.push(speaker._id);
  }

  const day = "2027-05-27T";
  const agenda = [
    { title: "Opening session", startsAt: `${day}09:30:00+01:00`, endsAt: `${day}10:00:00+01:00` },
    { title: "Ideas for tomorrow", startsAt: `${day}10:15:00+01:00`, endsAt: `${day}10:45:00+01:00` },
    { title: "Building ideas locally", startsAt: `${day}11:00:00+01:00`, endsAt: `${day}11:30:00+01:00` },
  ];
  for (const [index, item] of agenda.entries()) {
    await SessionModel.updateOne(
      { eventId: event._id, startsAt: new Date(item.startsAt) },
      { $setOnInsert: {
        eventId: event._id, speakerId: speakerIds[index], title: item.title, startsAt: new Date(item.startsAt),
        endsAt: new Date(item.endsAt), status: "draft", sortOrder: index,
      } },
      { upsert: true, setDefaultsOnInsert: true },
    );
  }

  const tickets = [
    { name: "Regular", priceKobo: 1_000_000 },
    { name: "Premium", priceKobo: 2_000_000 },
    { name: "VIP", priceKobo: 5_000_000 },
  ];
  for (const [index, ticket] of tickets.entries()) {
    await TicketTypeModel.updateOne(
      { eventId: event._id, name: ticket.name },
      { $setOnInsert: { ...ticket, eventId: event._id, benefits: [], status: "draft", sortOrder: index } },
      { upsert: true, setDefaultsOnInsert: true },
    );
  }

  const faqs = [
    {
      question: "When is TEDxAwka?",
      answer: "TEDxAwka takes place on 27 May 2027. Check this website and our social channels for programme and arrival-time updates as the event gets closer.",
    },
    {
      question: "Where is the event?",
      answer: "TEDxAwka will be held at Genesis Cinema in Awka, Anambra State, Nigeria.",
    },
    {
      question: "How can I get a ticket?",
      answer: "Choose an available ticket on this website and follow its checkout link to complete your booking. Ticket availability and prices are shown on the Tickets section.",
    },
    {
      question: "What does a TEDx event include?",
      answer: "TEDx events bring people together to share ideas through talks and other forms of presentation. TEDxAwka is independently organized under a license from TED.",
    },
    {
      question: "Who can attend TEDxAwka?",
      answer: "Anyone interested in ideas and the people shaping our community is welcome. Please check the ticket details for event access information.",
    },
    {
      question: "Where can I find the programme and speakers?",
      answer: "The programme and speaker information will be shared on this website as event details are confirmed.",
    },
    {
      question: "Who should I contact with another question?",
      answer: "Use the Contact section on this website to reach the TEDxAwka team.",
    },
  ];
  for (const [index, faq] of faqs.entries()) {
    await FaqModel.updateOne(
      { question: faq.question },
      { $set: { ...faq, status: "published", sortOrder: index } },
      { upsert: true },
    );
  }

  const sponsors = [
    { name: "Sample Partner One", tier: "Partner" },
    { name: "Sample Partner Two", tier: "Supporter" },
  ];
  for (const [index, sponsor] of sponsors.entries()) {
    await SponsorModel.updateOne({ name: sponsor.name }, { $setOnInsert: { ...sponsor, status: "draft", sortOrder: index } }, { upsert: true });
  }

  const team = [
    { name: "Ada Okafor", roleTitle: "Event Lead" },
    { name: "Chuka Nwosu", roleTitle: "Programme Lead" },
  ];
  for (const [index, member] of team.entries()) {
    await TeamMemberModel.updateOne({ name: member.name, roleTitle: member.roleTitle }, { $setOnInsert: { ...member, status: "draft", sortOrder: index } }, { upsert: true });
  }

  await SettingModel.updateOne(
    { key: "site-content" },
    { $setOnInsert: { key: "site-content", value: { socialLinks: {}, footerCopy: "" } } },
    { upsert: true },
  );
  console.info("TEDxAwka sample content is ready. Seed admin credentials were synchronized from .env.");
}

seed()
  .then(async () => mongoose.disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await mongoose.disconnect();
    process.exitCode = 1;
  });

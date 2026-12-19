import type { Metadata } from "next";
import { ContactPage } from "@/components/public/contact-page";
import { getPublicHomeData } from "@/server/services/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicHomeData();
  return { title: `Contact | ${content.event?.name ?? "TEDxAwka"}`, description: `Contact ${content.event?.name ?? "TEDxAwka"}.` };
}

export default async function ContactRoute() {
  const content = await getPublicHomeData();
  return <ContactPage content={content} />;
}

import type { PublicHomeData } from "@/server/services/public-content";
import Image from "next/image";
import { SiteHeader } from "./sections/site-header";
import { SiteFooter } from "./sections/site-footer";
import "./about-page.css";

const aboutCopy = {
  intro: "TEDxAwka is more than an event; it is a platform for ideas, diverse perspectives, and meaningful conversations that challenge thinking and inspire new possibilities.",
  vision: "To be a catalyst for ideas, a beacon of inspiration, and a driving force for meaningful conversations that shape perspectives and inspire positive change in our community and beyond.",
  mission: "To bring together curious minds, diverse perspectives, and inspiring voices through ideas worth spreading, creating a platform for meaningful conversations, shared learning, and possibilities that inspire positive change in our community and beyond.",
  story: [
    "TEDxAwka is built on the belief that every great idea begins with a conversation. What started as a platform to bring people together around ideas has grown into a space for sharing perspectives, exploring possibilities, and connecting people from different backgrounds.",
    "Our journey is driven by curiosity and the belief that ideas can shape how we see the world. Through each edition, we aim to create meaningful experiences that extend beyond the stage, inspire fresh thinking, and leave lasting impressions on our community.",
  ],
};

function videoEmbedUrl(value?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
    if (["www.youtube.com", "youtube.com"].includes(url.hostname)) {
      const id = url.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (url.hostname === "vimeo.com") return `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean).pop()}`;
    if (url.hostname === "player.vimeo.com") return url.toString();
  } catch { return null; }
  return null;
}

export function AboutPage({ content }: { content: PublicHomeData }) {
  const embed = videoEmbedUrl(content.aboutVideoUrl);
  const story = content.aboutStory?.split(/\n\s*\n/).filter(Boolean) ?? aboutCopy.story;
  return <><SiteHeader /><main className="about-page">
    <section className="about-intro"><h1>About Us</h1><p>{content.aboutIntro || aboutCopy.intro}</p></section>
    <div className="about-video" aria-hidden="true" />
    <section className="about-vision"><h2>Who<br />We Are</h2><div><article><h3>OUR VISION</h3><p>{content.vision || aboutCopy.vision}</p></article><article><h3>OUR MISSION</h3><p>{content.mission || aboutCopy.mission}</p></article></div></section>
    <section className="about-story"><div className="about-story-video">{embed ? <iframe src={embed} title="TEDxAwka video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <span aria-hidden="true">▶</span>}</div>{story.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</section>
    <section className="about-team"><div className="about-team-heading"><h2>Meet the<br />Team</h2><p>Meet the minds behind TEDx Awka, building with curiosity, creativity, technology, and a shared vision for what’s possible.</p></div>
      {content.team.length ? <div className="about-team-groups">{[...new Set(content.team.map((member) => member.groupName))].map((group) => <div className="about-team-group" key={group}><h3>{group}</h3><div className="about-team-grid">{content.team.filter((member) => member.groupName === group).map((member) => <article key={member.id} className="about-team-card">{member.photoUrl ? <Image src={member.photoUrl} alt={member.name} width={720} height={600} unoptimized /> : <div className="about-team-avatar" aria-hidden="true">{member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>}<h4>{member.name}</h4><p>{member.roleTitle}</p>{member.linkedinUrl ? <a href={member.linkedinUrl} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`}>in</a> : null}</article>)}</div></div>)}</div> : <p className="about-empty">Team profiles will be announced soon.</p>}
    </section>
  </main><SiteFooter content={content} /></>;
}

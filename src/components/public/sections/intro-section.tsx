import Link from "next/link";
import type { PublicEvent } from "./shared";
import "./intro-section.css";

/* Replace with your real photo, e.g. a crowd shot from a past TEDxAwka. */
const INTRO_IMAGE = "/images/intro-event.jpg";
const ABOUT_HREF = "/about";

/* Underlines the last two words with a red hand-drawn wave. */
function SquiggleTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  const wavy = words.length >= 3 ? 2 : 1;
  const plain = words.slice(0, words.length - wavy).join(" ");
  const tail = words.slice(words.length - wavy);
  return (
    <>
      {plain}
      {plain ? " " : ""}
      {tail.map((word, i) => (
        <span key={`${word}-${i}`} className="intro-squiggle">
          {word}
          {i < tail.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export function IntroSection({ event }: { event: PublicEvent }) {
  return (
    <section id="about" className="intro-section" aria-labelledby="intro-title">
      <div className="intro-top section-wrap">
        <div className="intro-head">
          <h2 id="intro-title">
            <SquiggleTitle title="Stories Worth Telling." />
          </h2>
          <Link className="intro-button" href={ABOUT_HREF}>
            About TEDx Awka
          </Link>
        </div>
        <div className="intro-content">
          <p className="intro-kicker">A space for ideas to be heard.</p>
          {event?.description ? (
            <p className="intro-body">{event.description}</p>
          ) : null}
        </div>
      </div>
      <figure className="intro-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={INTRO_IMAGE}
          alt="A speaker on stage in front of a seated TEDx audience"
          loading="lazy"
        />
      </figure>
    </section>
  );
}
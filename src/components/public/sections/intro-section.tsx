import Link from "next/link";
import type { PublicEvent } from "./shared";
import { IntroVideoPlayer } from "./intro-video-player";
import "./intro-section.css";

const INTRO_VIDEO = "/videos/intro-video.mp4";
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
        <IntroVideoPlayer src={INTRO_VIDEO} />
      </figure>
    </section>
  );
}

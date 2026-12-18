import type { PublicEvent } from "./shared";
import { formatDate } from "./shared";
import "./hero-section.css";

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
        <span key={`${word}-${i}`} className="squiggle">
          {word}
          {i < tail.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

function BridgeArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 520 640"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <g fill="currentColor">
        {/* tall pylon pair */}
        <path d="M330 640 L372 150 L420 118 L430 640 Z" opacity="0.95" />
        <path d="M430 640 L424 190 L470 230 L520 640 Z" opacity="0.8" />
        {/* shorter pylon pair */}
        <path d="M150 640 L178 330 L214 300 L214 640 Z" opacity="0.7" />
        <path d="M214 640 L216 360 L244 372 L290 640 Z" opacity="0.6" />
        {/* stars */}
        <path d="M400 20 L408 60 L440 52 L412 78 L428 112 L398 92 L372 112 L384 78 L360 56 L392 58 Z" opacity="0.8" />
        <path d="M488 110 L493 134 L512 128 L497 146 L506 164 L488 154 L472 164 L478 144 L466 130 L484 132 Z" opacity="0.7" />
      </g>
      <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.55">
        <path d="M372 160 L60 640 M376 200 L120 640 M380 260 L190 640" />
        <path d="M424 200 L520 560 M428 260 L520 620 M420 300 L470 640" />
        <path d="M178 340 L20 640 M184 380 L70 640" />
      </g>
    </svg>
  );
}

export function HeroSection({ event }: { event: PublicEvent }) {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-card">
        <BridgeArt />
        <div className="hero-copy">
          {event ? (
            <>
              <h1 id="hero-title">
                <SquiggleTitle title={event.heroTitle ?? event.name} />
              </h1>
              {event.heroSubtitle ? (
                <p className="hero-subtitle">{event.heroSubtitle}</p>
              ) : null}
              <div className="hero-details">
                <span>{formatDate(event.date)}</span>
                <span>{event.venue}</span>
              </div>
            </>
          ) : (
            <>
              <h1 id="hero-title">Ideas Worth Spreading.</h1>
            </>
          )}
          <div className="hero-actions">
            <a className="button button-primary" href="#tickets">
              Explore tickets
            </a>
            <a
              className="button button-play"
              href="#about"
              aria-label={`About ${event?.name ?? "the event"}`}
            >
              <svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true">
                <path d="M2 2.5v17a1 1 0 0 0 1.5.9l14-8.5a1 1 0 0 0 0-1.8l-14-8.5A1 1 0 0 0 2 2.5Z" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>
        {event?.venue || event?.address ? (
          <p className="hero-location">
            {[event.venue, event.address].filter(Boolean).join(", ")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
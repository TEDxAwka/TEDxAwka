"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { PublicSpeaker } from "./shared";
import "./speakers-section.css";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("");
}

export function SpeakersSection({ speakers }: { speakers: PublicSpeaker[] }) {
  const count = speakers.length;
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  // Scroll drives the carousel: the section pins, and scroll progress
  // moves each card along the row, tilting and dimming the ones off-centre.
  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin || count < 1) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const stickTop = parseFloat(getComputedStyle(pin).top) || 0;
      const range = rect.height - pin.offsetHeight;
      const progress = range > 0 ? clamp((stickTop - rect.top) / range, 0, 1) : 0;
      const position = progress * (count - 1);

      section.style.setProperty("--p", progress.toFixed(4));
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const d = i - position;
        const ad = Math.abs(d);
        card.style.setProperty("--d", d.toFixed(3));
        card.style.setProperty("--ad", ad.toFixed(3));
        card.style.setProperty("--r", clamp(d, -1, 1).toFixed(3));
        card.style.setProperty("--b", (1 - Math.min(ad, 1) * 0.5).toFixed(3));
        card.style.setProperty(
          "--o",
          clamp(1 - (ad - 2.2) * 1.2, 0, 1).toFixed(3),
        );
        card.style.zIndex = String(Math.round(100 - ad * 10));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <section
      ref={sectionRef}
      className={`speakers-section${count > 1 ? " is-pinned" : ""}`}
      id="speakers"
      aria-labelledby="speakers-title"
      style={{ "--n": count } as CSSProperties}
    >
      <div ref={pinRef} className="speakers-pin">
        <div className="speakers-head">
          <h2 id="speakers-title">Meet the Speakers</h2>
          <p>People bringing their ideas to the TEDxAwka stage.</p>
          {count > 1 ? (
            <span className="speakers-progress" aria-hidden="true" />
          ) : null}
        </div>

        {count ? (
          <div className="speakers-stage">
            {speakers.map((speaker, index) => (
              <article
                className="speaker-card"
                key={speaker.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                style={
                  {
                    "--d": index,
                    "--ad": index,
                    "--r": Math.min(index, 1),
                    "--b": index === 0 ? 1 : 0.5,
                    "--o": index > 2 ? 0 : 1,
                  } as CSSProperties
                }
              >
                <div className="speaker-card-top" aria-hidden="true">
                  <i />
                  <span>···</span>
                </div>
                {speaker.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="speaker-photo"
                    src={speaker.photoUrl}
                    alt={speaker.name}
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="speaker-photo speaker-photo-empty"
                    role="img"
                    aria-label={`${speaker.name} portrait pending`}
                  >
                    {initials(speaker.name)}
                  </div>
                )}
                <h3>{speaker.name}</h3>
                {speaker.title ? <p>{speaker.title}</p> : null}
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-note speakers-empty">
            Speaker announcements will appear here.
          </p>
        )}
      </div>
    </section>
  );
}